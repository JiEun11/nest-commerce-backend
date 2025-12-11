import { IsUUID, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class OrderItemDto {
  @ApiProperty({
    description: '상품 ID (UUID v4)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID('4', { message: '올바른 상품 UUID 형식이 아닙니다' })
  productId: string;

  @ApiProperty({
    description: '구매 수량 (1개 이상)',
    example: 2,
    minimum: 1,
  })
  @IsNumber({}, { message: '수량은 숫자여야 합니다' })
  @Min(1, { message: '수량은 최소 1개 이상이어야 합니다' })
  quantity: number;
}
