import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';

@ApiTags('Order')
@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) { }

  @UseGuards(JwtAuthGuard)
  @Post()
  @ApiBearerAuth()
  @ApiOperation({
    summary: '주문 생성',
    description:
      '실제 주문을 생성하고 결제를 진행합니다. 재고가 차감되며 쿠폰이 사용됩니다.',
  })
  @ApiBody({ type: CreateOrderDto })
  @ApiResponse({
    status: 201,
    description: '주문 생성 성공',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        orderId: {
          type: 'string',
          format: 'uuid',
          example: '550e8400-e29b-41d4-a716-446655440000',
        },
        originalAmount: {
          type: 'number',
          example: 1500000,
          description: '원가',
        },
        discountAmount: {
          type: 'number',
          example: 150000,
          description: '총 할인 금액',
        },
        totalAmount: {
          type: 'number',
          example: 1350000,
          description: '최종 결제 금액',
        },
        orderItems: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              orderId: { type: 'string', format: 'uuid' },
              productId: { type: 'string', format: 'uuid' },
              quantity: { type: 'number' },
              unitPrice: { type: 'number' },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '재고 부족 또는 잘못된 요청',
  })
  @ApiResponse({
    status: 401,
    description: '인증 필요',
  })
  @ApiResponse({
    status: 404,
    description: '상품 또는 쿠폰을 찾을 수 없음',
  })
  create(@Req() req: any, @Body() dto: CreateOrderDto) {
    return this.orderService.createOrder(req.user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('preview')
  @ApiBearerAuth()
  @ApiOperation({
    summary: '주문 미리보기',
    description:
      '실제 주문 생성 전 최종 금액을 미리 확인합니다. DB 변경 없이 계산만 수행합니다.',
  })
  @ApiBody({ type: CreateOrderDto })
  @ApiResponse({
    status: 200,
    description: '주문 미리보기 성공',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        originalAmount: {
          type: 'number',
          example: 1500000,
          description: '원가',
        },
        discountAmount: {
          type: 'number',
          example: 150000,
          description: '총 할인 금액',
        },
        finalAmount: {
          type: 'number',
          example: 1350000,
          description: '최종 결제 금액',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '재고 부족 또는 잘못된 요청',
  })
  @ApiResponse({
    status: 401,
    description: '인증 필요',
  })
  @ApiResponse({
    status: 404,
    description: '상품 또는 쿠폰을 찾을 수 없음',
  })
  async preview(@Req() req: any, @Body() dto: CreateOrderDto) {
    return this.orderService.previewOrder(req.user.userId, dto);
  }
}
