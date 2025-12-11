import { Test, TestingModule } from '@nestjs/testing';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';

describe('OrderController', () => {
  let controller: OrderController;

  const mockOrderService = {
    createOrder: jest.fn(),
    previewOrder: jest.fn(),
  };

  const mockPreviewDto: CreateOrderDto = {
    orderItems: [{ productId: 'prod-1', quantity: 2 }],
    couponIds: ['coupon-1'],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [
        {
          provide: OrderService,
          useValue: mockOrderService,
        },
      ],
    }).compile();

    controller = module.get<OrderController>(OrderController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call previewOrder on service', async () => {
    jest.spyOn(mockOrderService, 'previewOrder').mockResolvedValue({
      success: true,
      finalAmount: 18000,
    });

    const mockRequest = {
      user: {
        userId: 'beea3f4e-e3f1-41dd-8ba2-d8b04bab2bf8',
        loginId: 'test-user',
        email: 'test@example.com',
      },
    };

    const result = await controller.preview(mockRequest as any, mockPreviewDto);

    expect(mockOrderService.previewOrder).toHaveBeenCalledWith(
      'beea3f4e-e3f1-41dd-8ba2-d8b04bab2bf8',
      mockPreviewDto,
    );

    expect(result).toEqual({
      success: true,
      finalAmount: 18000,
    });
  });

  it('should create order', async () => {
    const mockResult = { success: true, orderId: 'order-123' };
    mockOrderService.createOrder.mockResolvedValue(mockResult);

    const mockRequest = {
      user: {
        userId: 'beea3f4e-e3f1-41dd-8ba2-d8b04bab2bf8',
        loginId: 'test-user',
        email: 'test@example.com',
      },
    };

    const dto = { orderItems: [{ productId: 'prod-1', quantity: 1 }] };

    const result = await controller.create(mockRequest as any, dto);

    expect(mockOrderService.createOrder).toHaveBeenCalledWith(
      'beea3f4e-e3f1-41dd-8ba2-d8b04bab2bf8',
      dto,
    );

    expect(result).toEqual(mockResult);
  });
});
