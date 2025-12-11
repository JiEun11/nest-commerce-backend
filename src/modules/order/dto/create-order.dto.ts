import { IsArray, IsOptional, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { OrderItemDto } from './order-item.dto';

export class CreateOrderDto {
  @ApiProperty({
    description: '주문할 상품 목록',
    type: [OrderItemDto],
    example: [
      {
        productId: '550e8400-e29b-41d4-a716-446655440000',
        quantity: 1,
      },
      {
        productId: '660e8400-e29b-41d4-a716-446655440111',
        quantity: 3,
      },
    ],
  })
  @IsArray({ message: 'orderItems는 배열이어야 합니다' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  orderItems: OrderItemDto[];

  @ApiProperty({
    description: '적용할 쿠폰 ID 목록 (선택값)',
    type: [String],
    required: false,
    example: [
      '770e8400-e29b-41d4-a716-446655440222',
      '880e8400-e29b-41d4-a716-446655440333',
    ],
  })
  @IsArray({ message: 'couponIds는 배열이어야 합니다' })
  @IsUUID('4', { each: true, message: '쿠폰 ID는 UUID 형식이어야 합니다' })
  @IsOptional()
  couponIds?: string[];
}
