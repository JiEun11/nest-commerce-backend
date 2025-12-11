import {
  IsUUID,
  IsEnum,
  IsNumber,
  Min,
  IsArray,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CouponType } from '../entities/coupon.entity';

export class CreateCouponDto {
  @ApiProperty({
    description: '쿠폰을 발급받을 사용자 UUID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID('4')
  userId: string;

  @ApiProperty({
    description: '쿠폰 타입 (PERCENT: 정률, FIXED: 정액)',
    enum: CouponType,
    example: CouponType.PERCENT,
  })
  @IsEnum(CouponType)
  type: CouponType;

  @ApiProperty({
    description: '할인 값 (PERCENT인 경우 퍼센트, FIXED인 경우 금액)',
    example: 10,
  })
  @IsNumber()
  @Min(0)
  value: number;

  @ApiProperty({
    description: '쿠폰 사용을 위한 최소 주문 금액',
    example: 100000,
    default: 0,
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  minOrderAmount?: number;

  @ApiProperty({
    description: '최대 할인 금액 (PERCENT 타입에서 중요)',
    example: 50000,
    default: 0,
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  maxDiscount?: number;

  @ApiProperty({
    description: '적용 가능한 카테고리 목록 (빈 배열이면 모든 카테고리에 적용)',
    type: [String],
    example: ['ELECTRONICS'],
    required: false,
  })
  @IsArray()
  @IsOptional()
  applicableCategories?: string[];
}
