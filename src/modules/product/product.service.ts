import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryRunner } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) { }

  async findAll(): Promise<Product[]> {
    return this.productRepository.find();
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException(`상품 id: ${id}가 존재하지 않습니다.`);
    }
    return product;
  }

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const product = this.productRepository.create(createProductDto);
    return this.productRepository.save(product);
  }

  /** 결제 과정에서 재고 차감 */
  async decreaseStock(id: string, quantity: number): Promise<Product> {
    const product = await this.findOne(id);

    if (product.stock < quantity) {
      throw new BadRequestException(
        `상품 ${product.name}의 재고가 부족합니다.`,
      );
    }

    product.stock -= quantity;

    return this.productRepository.save(product);
  }

  async decreaseStockWithLock(
    queryRunner: QueryRunner,
    productId: string,
    quantity: number,
  ): Promise<void> {
    // 비관적 락(FOR UPDATE)으로 상품 조회
    const product = await queryRunner.manager.findOne(Product, {
      where: { id: productId },
      lock: { mode: 'pessimistic_write' },
    });

    if (!product) {
      throw new NotFoundException(`상품 id: ${productId}가 존재하지 않습니다.`);
    }

    // 재고 확인
    if (product.stock < quantity) {
      throw new BadRequestException(
        `상품 ${product.name}의 재고가 부족합니다. 현재 재고: ${product.stock}개, 요청 수량 : ${quantity}개`,
      );
    }

    // 재고 차감
    product.stock -= quantity;
    await queryRunner.manager.save(Product, product);
  }
}
