import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { ProductService } from './product.service';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';

@ApiTags('Product')
@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) { }

  @Get()
  @ApiOperation({
    summary: '전체 상품 목록 조회',
    description: '등록된 모든 상품의 목록을 조회합니다.',
  })
  @ApiResponse({
    status: 200,
    description: '상품 목록 조회 성공',
    type: [Product],
  })
  findAll(): Promise<Product[]> {
    return this.productService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: '특정 상품 상세 조회',
    description: 'UUID를 통해 특정 상품의 상세 정보를 조회합니다.',
  })
  @ApiParam({
    name: 'id',
    description: '상품 UUID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: '상품 조회 성공',
    type: Product,
  })
  @ApiResponse({
    status: 404,
    description: '상품을 찾을 수 없음',
  })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Product> {
    return this.productService.findOne(id);
  }

  @Post()
  @ApiOperation({
    summary: '새 상품 등록',
    description: '새로운 상품을 등록합니다. (관리자용)',
  })
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({
    status: 201,
    description: '상품 등록 성공',
    type: Product,
  })
  @ApiResponse({
    status: 400,
    description: '잘못된 요청 데이터',
  })
  create(@Body() createProductDto: CreateProductDto): Promise<Product> {
    return this.productService.create(createProductDto);
  }

  @Post('decrease-stock')
  @ApiOperation({
    summary: '재고 차감 (내부용)',
    description: '테스트 및 디버깅용 재고 차감 API입니다.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          format: 'uuid',
          description: '상품 UUID',
        },
        quantity: {
          type: 'number',
          description: '차감할 수량',
          minimum: 1,
        },
      },
      required: ['id', 'quantity'],
    },
  })
  @ApiResponse({
    status: 200,
    description: '재고 차감 성공',
    type: Product,
  })
  @ApiResponse({
    status: 400,
    description: '재고 부족',
  })
  @ApiResponse({
    status: 404,
    description: '상품을 찾을 수 없음',
  })
  async decreaseStockForTesting(
    @Body() body: { id: string; quantity: number },
  ) {
    return this.productService.decreaseStock(body.id, body.quantity);
  }
}
