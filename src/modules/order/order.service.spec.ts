import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { OrderService } from './order.service';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderCoupon } from './entities/order-coupon.entity';
import { ProductService } from '../product/product.service';
import { CouponService } from '../coupon/coupon.service';
import { Product, ProductCategory } from '../product/entities/product.entity';
import { Coupon, CouponType } from '../coupon/entities/coupon.entity';

describe('OrderService', () => {
  let service: OrderService;
  let productService: jest.Mocked<ProductService>;
  let couponService: jest.Mocked<CouponService>;
  let mockQueryRunner: any;
  let mockDataSource: jest.Mocked<DataSource>;

  // Mock 데이터
  const mockProduct: Product = {
    id: 'prod-1',
    name: 'iPhone 15',
    price: 1500000,
    stock: 10,
    category: ProductCategory.ELECTRONICS,
  };

  const mockCoupon: Coupon = {
    id: 'coupon-1',
    userId: 'user-1',
    type: CouponType.PERCENT,
    value: 10,
    isActive: true,
    minOrderAmount: 100000,
    maxDiscount: 100000,
    applicableCategories: [ProductCategory.ELECTRONICS],
  };

  beforeEach(async () => {
    // QueryRunner Mock
    mockQueryRunner = {
      connect: jest.fn(),
      startTransaction: jest.fn(),
      commitTransaction: jest.fn(),
      rollbackTransaction: jest.fn(),
      release: jest.fn(),
      manager: {
        create: jest.fn(),
        save: jest.fn(),
        findOne: jest.fn(),
        update: jest.fn(),
      },
    };

    // DataSource Mock
    mockDataSource = {
      createQueryRunner: jest.fn().mockReturnValue(mockQueryRunner),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        { provide: DataSource, useValue: mockDataSource },
        { provide: getRepositoryToken(Order), useValue: {} },
        { provide: getRepositoryToken(OrderItem), useValue: {} },
        { provide: getRepositoryToken(OrderCoupon), useValue: {} },
        {
          provide: ProductService,
          useValue: {
            findOne: jest.fn(),
            decreaseStockWithLock: jest.fn(),
          },
        },
        {
          provide: CouponService,
          useValue: {
            findMyCoupons: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
    productService = module.get(ProductService);
    couponService = module.get(CouponService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // 결제 미리보기 테스트
  describe('previewOrder', () => {
    it('should calculate order preview with coupon', async () => {
      productService.findOne.mockResolvedValue(mockProduct);
      couponService.findMyCoupons.mockResolvedValue([mockCoupon]);

      const dto = {
        orderItems: [{ productId: 'prod-1', quantity: 2 }],
        couponIds: ['coupon-1'],
      };

      const result = await service.previewOrder('user-1', dto);

      expect(result.originalAmount).toBe(3000000); // 1,500,000 * 2
      expect(result.discountAmount).toBe(100000); // 10% 할인 (최대 100,000원)
      expect(result.finalAmount).toBe(2900000);
      expect(result.success).toBe(true);
    });

    it('should throw error when stock insufficient', async () => {
      const outOfStockProduct = { ...mockProduct, stock: 1 };
      productService.findOne.mockResolvedValue(outOfStockProduct);

      const dto = {
        orderItems: [{ productId: 'prod-1', quantity: 5 }],
      };

      await expect(service.previewOrder('user-1', dto)).rejects.toThrow(
        '재고 부족',
      );
    });
  });

  // 실제 주문 생성 테스트
  describe('createOrder', () => {
    it('should create order with transaction', async () => {
      // Mock 설정
      productService.findOne.mockResolvedValue(mockProduct);
      couponService.findMyCoupons.mockResolvedValue([mockCoupon]);
      productService.decreaseStockWithLock.mockResolvedValue(undefined);

      const mockOrder = {
        id: 'order-1',
        userId: 'user-1',
        originalAmount: 3000000,
        discountAmount: 100000,
        totalAmount: 2900000,
        status: OrderStatus.COMPLETED,
      };

      mockQueryRunner.manager.create.mockReturnValue(mockOrder);
      mockQueryRunner.manager.save.mockResolvedValue(mockOrder);

      const dto = {
        orderItems: [{ productId: 'prod-1', quantity: 2 }],
        couponIds: ['coupon-1'],
      };

      const result = await service.createOrder('user-1', dto);

      // 트랜잭션 시작/커밋 검증
      expect(mockQueryRunner.connect).toHaveBeenCalled();
      expect(mockQueryRunner.startTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.release).toHaveBeenCalled();

      // 재고 차감 호출 검증 (비관적 락)
      expect(productService.decreaseStockWithLock).toHaveBeenCalledWith(
        mockQueryRunner,
        'prod-1',
        2,
      );

      // 사용된 쿠폰 비활성화 검증
      expect(mockQueryRunner.manager.update).toHaveBeenCalledWith(
        Coupon,
        { id: 'coupon-1' },
        { isActive: false },
      );

      // 결과 검증
      expect(result.success).toBe(true);
      expect(result.orderId).toBe('order-1');
      expect(result.totalAmount).toBe(2900000);
    });

    it('should rollback transaction on error', async () => {
      // 1) 상품 조회는 정상
      productService.findOne.mockResolvedValue(mockProduct);
      // 2) 쿠폰도 없음 (상관 없음)
      couponService.findMyCoupons.mockResolvedValue([]);
      // 3) 저장 단계에서 에러를 터뜨리기 위해 save를 에러로 mock
      mockQueryRunner.manager.save.mockRejectedValue(new Error('DB Error'));

      const dto = {
        orderItems: [{ productId: 'prod-1', quantity: 2 }],
      };

      await expect(service.createOrder('user-1', dto)).rejects.toThrow(
        'DB Error',
      );

      // 롤백과 release가 호출됐는지만 검증
      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.release).toHaveBeenCalled();
    });
  });

  // 쿠폰 적용 로직 테스트 (private 메서드는 간접 테스트)
  describe('coupon application logic', () => {
    it('should apply PERCENT coupon before FIXED coupon', async () => {
      const percentCoupon: Coupon = {
        ...mockCoupon,
        id: 'percent-1',
        type: CouponType.PERCENT,
        value: 10,
      };

      const fixedCoupon: Coupon = {
        ...mockCoupon,
        id: 'fixed-1',
        type: CouponType.FIXED,
        value: 50000,
      };

      productService.findOne.mockResolvedValue(mockProduct);
      couponService.findMyCoupons.mockResolvedValue([
        fixedCoupon,
        percentCoupon,
      ]); // 순서 반대로 제공

      const dto = {
        orderItems: [{ productId: 'prod-1', quantity: 2 }],
        couponIds: ['percent-1', 'fixed-1'],
      };

      const result = await service.previewOrder('user-1', dto);

      // 정률 먼저 적용: 3,000,000 * 10% = 300,000 (최대 100,000)
      // 정액 적용: 2,900,000 - 50,000 = 2,850,000
      expect(result.finalAmount).toBe(2850000);
      expect(result.discountAmount).toBe(150000);
    });

    it('should filter coupons by product category', async () => {
      const clothingCoupon: Coupon = {
        ...mockCoupon,
        applicableCategories: [ProductCategory.CLOTHING],
      };

      productService.findOne.mockResolvedValue(mockProduct); // ELECTRONICS
      couponService.findMyCoupons.mockResolvedValue([clothingCoupon]);

      const dto = {
        orderItems: [{ productId: 'prod-1', quantity: 2 }],
      };

      const result = await service.previewOrder('user-1', dto);

      // 카테고리 불일치로 쿠폰 미적용
      expect(result.discountAmount).toBe(0);
      expect(result.finalAmount).toBe(3000000);
    });
  });
});
