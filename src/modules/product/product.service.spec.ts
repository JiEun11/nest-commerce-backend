import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, QueryRunner } from 'typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ProductService } from './product.service';
import { Product, ProductCategory } from './entities/product.entity';

describe('ProductService', () => {
  let service: ProductService;
  let repository: jest.Mocked<Repository<Product>>;

  // Mock 상품 데이터
  const mockProduct: Product = {
    id: '1',
    name: 'iPhone 15',
    price: 1500000,
    stock: 10,
    category: ProductCategory.ELECTRONICS,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        {
          provide: getRepositoryToken(Product),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
    repository = module.get(getRepositoryToken(Product));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // 기존 테스트
  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all products', async () => {
    repository.find.mockResolvedValue([mockProduct]);

    const result = await service.findAll();

    expect(repository.find).toHaveBeenCalled();
    expect(result).toEqual([mockProduct]);
  });

  it('should find one product', async () => {
    repository.findOne.mockResolvedValue(mockProduct);

    const result = await service.findOne('1');

    expect(repository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
    expect(result).toEqual(mockProduct);
  });

  it('should throw NotFoundException when product not found', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.findOne('999')).rejects.toThrow(NotFoundException);
    await expect(service.findOne('999')).rejects.toThrow(
      '상품 id: 999가 존재하지 않습니다.',
    );
  });

  // 재고 차감 테스트 (기존 메서드 - 동시성 제어 없음)
  describe('decreaseStock', () => {
    it('should decrease stock successfully', async () => {
      const product = { ...mockProduct, stock: 5 };
      repository.findOne.mockResolvedValue(product);
      repository.save.mockImplementation((p) => Promise.resolve(p as Product));

      const result = await service.decreaseStock('1', 3);

      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(result.stock).toBe(2);
      expect(repository.save).toHaveBeenCalled();
    });

    it('should throw BadRequestException when stock insufficient', async () => {
      const product = { ...mockProduct, stock: 2 };
      repository.findOne.mockResolvedValue(product);

      await expect(service.decreaseStock('1', 5)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.decreaseStock('1', 5)).rejects.toThrow(
        '상품 iPhone 15의 재고가 부족합니다.',
      );
    });
  });

  // 동시성 제어 재고 차감 테스트
  describe('decreaseStockWithLock', () => {
    let mockQueryRunner: jest.Mocked<QueryRunner>;

    beforeEach(() => {
      // QueryRunner Mock 생성
      mockQueryRunner = {
        manager: {
          findOne: jest.fn(),
          save: jest.fn(),
        },
      } as any;
    });

    it('should decrease stock with pessimistic lock', async () => {
      const product = { ...mockProduct, stock: 10 };
      mockQueryRunner.manager.findOne.mockResolvedValue(product);
      mockQueryRunner.manager.save.mockResolvedValue({
        ...product,
        stock: 8,
      });

      await service.decreaseStockWithLock(mockQueryRunner, '1', 2);

      // 비관적 락 옵션 검증
      expect(mockQueryRunner.manager.findOne).toHaveBeenCalledWith(Product, {
        where: { id: '1' },
        lock: { mode: 'pessimistic_write' },
      });

      // 재고가 8로 줄어들었는지 검증
      expect(mockQueryRunner.manager.save).toHaveBeenCalledWith(Product, {
        ...product,
        stock: 8,
      });
    });

    it('should throw NotFoundException when product not found', async () => {
      mockQueryRunner.manager.findOne.mockResolvedValue(null);

      await expect(
        service.decreaseStockWithLock(mockQueryRunner, '999', 2),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when stock insufficient', async () => {
      const product = { ...mockProduct, stock: 1 };
      mockQueryRunner.manager.findOne.mockResolvedValue(product);

      await expect(
        service.decreaseStockWithLock(mockQueryRunner, '1', 5),
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.decreaseStockWithLock(mockQueryRunner, '1', 5),
      ).rejects.toThrow(
        '상품 iPhone 15의 재고가 부족합니다. 현재 재고: 1개, 요청 수량 : 5개',
      );
    });
  });
});
