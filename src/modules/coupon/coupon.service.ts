import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Coupon } from './entities/coupon.entity';
import { CreateCouponDto } from './dto/create-coupon.dto';

@Injectable()
export class CouponService {
  constructor(
    @InjectRepository(Coupon)
    private couponRepository: Repository<Coupon>,
  ) { }

  async findMyCoupons(userId: string): Promise<Coupon[]> {
    return this.couponRepository.find({
      where: { userId, isActive: true },
    });
  }

  async createCoupon(dto: CreateCouponDto): Promise<Coupon> {
    const coupon = this.couponRepository.create({
      userId: dto.userId,
      type: dto.type,
      value: dto.value,
      minOrderAmount: dto.minOrderAmount,
      maxDiscount: dto.maxDiscount,
      applicableCategories: dto.applicableCategories ?? [],
    });

    return this.couponRepository.save(coupon);
  }
}
