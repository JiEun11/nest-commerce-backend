import { Test, TestingModule } from '@nestjs/testing';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';

describe('ProductController', () => {
  let controller: ProductController;

  const mockProductService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductController],
      providers: [
        {
          provide: ProductService,
          useValue: mockProductService,
        },
      ],
    }).compile();

    controller = module.get<ProductController>(ProductController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return all products', async () => {
    const products = [{ id: '1', name: 'iPhone', price: 1500000 }];
    jest
      .spyOn(mockProductService, 'findAll')
      .mockResolvedValue(products as any);

    const result = await controller.findAll();

    expect(mockProductService.findAll).toHaveBeenCalled();
    expect(result).toEqual(products);
  });

  it('should return one product', async () => {
    const product = { id: '1', name: 'iPhone', price: 1200000 };
    jest.spyOn(mockProductService, 'findOne').mockResolvedValue(product as any);

    const result = await controller.findOne('1');

    expect(mockProductService.findOne).toHaveBeenCalledWith('1');
    expect(result).toEqual(product);
  });

  it('should create a product', async () => {
    const dto = { name: 'MacBook', price: 2000000 };
    jest.spyOn(mockProductService, 'create').mockResolvedValue(dto as any);

    const result = await controller.create(dto as any);

    expect(mockProductService.create).toHaveBeenCalledWith(dto);
    expect(result).toEqual(dto);
  });
});
