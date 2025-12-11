import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderCoupon } from './entities/order-coupon.entity';
import { ProductService } from '../product/product.service';
import { CouponService } from '../coupon/coupon.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Product } from '../product/entities/product.entity';
import { Coupon, CouponType } from '../coupon/entities/coupon.entity';

interface DiscountResult {
  finalAmount: number;
  totalDiscount: number;
  appliedCoupons: Array<{ couponId: string; discount: number }>;
}

@Injectable()
export class OrderService {
  constructor(
    private dataSource: DataSource,
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepo: Repository<OrderItem>,
    @InjectRepository(OrderCoupon)
    private orderCouponRepo: Repository<OrderCoupon>,
    private productService: ProductService,
    private couponService: CouponService,
  ) { }

  /**
   * @description 결제 미리보기 : DB 변경 없음.
   * - 상품 조회 (price, category, stock 체크)
   * - 쿠폰 조회 (사용자 보유 쿠폰 중, 요청한 couponIds 필터링)
   * - 정률(PERCENT) 우선 적용 후 정액(FIXED) 쿠폰 순으로 할인 적용
   */
  async previewOrder(userId: string, dto: CreateOrderDto) {
    // 1) 상품 조회 + 재고 확인
    const products: Product[] = [];
    for (const item of dto.orderItems) {
      const product = await this.productService.findOne(item.productId);
      if (product.stock < item.quantity) {
        throw new NotFoundException(
          `재고 부족: ${product.name} (${product.stock}개 남음)`,
        );
      }
      products.push(product);
    }

    // 2) 원가 계산
    let originalAmount = 0;
    dto.orderItems.forEach((item, index) => {
      originalAmount += products[index].price * item.quantity;
    });

    // 3) 쿠폰 적용 시뮬레이션
    const coupons = await this.couponService.findMyCoupons(userId);
    const result = this.applyCoupons(originalAmount, coupons, products);

    return {
      success: true,
      originalAmount,
      discountAmount: result.totalDiscount,
      finalAmount: result.finalAmount,
    };
  }

  /**
   * @description 실제 주문 생성 (트랜젝션 및 동시성 제어)
   * 비관적 락(FOR UPDATE) 사용하여 동시성 문제를 해결
   * 여러 사용자가 동시에 같은 상품을 주문해도 재고가 음수가 되지 않음
   */
  async createOrder(userId: string, dto: CreateOrderDto): Promise<any> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1) 상품 조회 (락 없이, 초기 재고 확인용)
      const products: Product[] = [];
      for (const item of dto.orderItems) {
        const product = await this.productService.findOne(item.productId);
        products.push(product);
      }

      // 2) 원가 계산
      let originalAmount = 0;
      dto.orderItems.forEach((item, index) => {
        originalAmount += products[index].price * item.quantity;
      });

      // 3) 쿠폰 조회 및 적용
      const coupons = await this.couponService.findMyCoupons(userId);
      const requestedCoupons = dto.couponIds
        ? coupons.filter((coupon) => dto.couponIds.includes(coupon.id))
        : [];
      const discountResult = this.applyCoupons(
        originalAmount,
        requestedCoupons,
        products,
      );

      // 4) 주문 생성
      const order = queryRunner.manager.create(Order, {
        userId,
        originalAmount: originalAmount,
        discountAmount: discountResult.totalDiscount,
        totalAmount: discountResult.finalAmount,
        status: OrderStatus.COMPLETED,
      });

      const savedOrder = await queryRunner.manager.save(Order, order);

      // 5) 주문 상품 저장
      const orderItems = dto.orderItems.map((item, index) => ({
        orderId: savedOrder.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: products[index].price,
      }));

      await queryRunner.manager.save(OrderItem, orderItems);

      // 6) 적용된 쿠폰 저장
      if (discountResult.appliedCoupons.length > 0) {
        const orderCoupons = discountResult.appliedCoupons.map((coupon) => ({
          orderId: savedOrder.id,
          couponId: coupon.couponId,
          discountAmount: coupon.discount,
        }));
        await queryRunner.manager.save(OrderCoupon, orderCoupons);
      }

      // 7) 적용된 쿠폰 상태 비활성화
      if (discountResult.appliedCoupons.length > 0) {
        // 사용된 쿠폰 상태 업데이트
        for (const appliedCoupon of discountResult.appliedCoupons) {
          await queryRunner.manager.update(
            Coupon,
            { id: appliedCoupon.couponId }, { isActive: false }
          )
        }
      }

      // 8) 재고 차감 (동시성 제어 - 비관적 락)
      for (const item of dto.orderItems) {
        await this.productService.decreaseStockWithLock(
          queryRunner,
          item.productId,
          item.quantity,
        );
      }

      await queryRunner.commitTransaction();

      return {
        success: true,
        orderId: savedOrder.id,
        originalAmount: originalAmount,
        discountAmount: discountResult.totalDiscount,
        totalAmount: discountResult.finalAmount,
        appliedCoupons: discountResult.appliedCoupons,
        orderItems,
      };
    } catch (e) {
      await queryRunner.rollbackTransaction();
      throw e;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * @description 쿠폰 할인 계산 로직
   * - 정률(PERCENT) 먼저 적용, 그 다음 정액(FIXED)
   * - 쿠폰이 특정 카테고리 전용이면 products 중 해당 카테고리가 포함되는지 체크
   * - 카테고리별 쿠폰 필터링
   */
  private applyCoupons(
    amount: number,
    coupons: Coupon[],
    products: Product[],
  ): DiscountResult {
    let currentAmount = amount;
    let totalDiscount = 0;
    const appliedCoupons: Array<{ couponId: string; discount: number }> = [];

    // 상품 카테고리에 적용 가능한 쿠폰만 남기기
    const validCoupons = coupons.filter((coupon) =>
      products.some(
        (product) =>
          coupon.applicableCategories.length === 0 ||
          coupon.applicableCategories.includes(product.category),
      ),
    );

    // 1) 정률 쿠폰 적용 (할인율 높은 순)
    const percentCoupons = validCoupons
      .filter((coupon) => coupon.type === CouponType.PERCENT)
      .sort((a, b) => b.value - a.value);

    for (const coupon of percentCoupons) {
      if (currentAmount >= coupon.minOrderAmount) {
        const discount = Math.min(
          currentAmount * (coupon.value / 100),
          coupon.maxDiscount,
        );
        currentAmount -= discount;
        totalDiscount += discount;
        appliedCoupons.push({ couponId: coupon.id, discount });
      }
    }

    // 2) 정액 쿠폰 적용 (할인 금액 높은 순)
    const fixedCoupons = validCoupons
      .filter((coupon) => coupon.type === CouponType.FIXED)
      .sort((a, b) => b.value - a.value);

    for (const coupon of fixedCoupons) {
      if (currentAmount >= coupon.minOrderAmount) {
        const discount = Math.min(
          coupon.value,
          coupon.maxDiscount,
          currentAmount,
        );
        currentAmount -= discount;
        totalDiscount += discount;
        appliedCoupons.push({ couponId: coupon.id, discount });
      }
    }

    return {
      finalAmount: Math.max(0, currentAmount),
      totalDiscount,
      appliedCoupons,
    };
  }
}
