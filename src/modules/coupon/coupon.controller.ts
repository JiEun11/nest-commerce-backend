import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { CouponService } from './coupon.service';
import { Coupon } from './entities/coupon.entity';
import { CreateCouponDto } from './dto/create-coupon.dto';

class CouponResponseDto {
  id: string;
  userId: string;
  type: string;
  value: number;
  isActive: boolean;
  minOrderAmount: number;
  maxDiscount: number;
  applicableCategories: string[];
}

@ApiTags('Coupon')
@Controller('coupon')
export class CouponController {
  constructor(private readonly couponService: CouponService) { }

  @UseGuards(JwtAuthGuard)
  @Get('my-coupons')
  @ApiBearerAuth()
  @ApiOperation({
    summary: '내 쿠폰 목록 조회',
    description:
      'JWT 기반 인증 후, 로그인한 사용자가 보유한 활성 쿠폰 목록을 반환합니다.',
  })
  @ApiResponse({
    status: 200,
    description: '쿠폰 목록 조회 성공',
    type: [CouponResponseDto],
  })
  @ApiResponse({
    status: 401,
    description: '인증 필요',
  })
  findMyCoupons(@Req() req: any): Promise<Coupon[]> {
    return this.couponService.findMyCoupons(req.user.userId);
  }

  @Post()
  @ApiOperation({
    summary: '쿠폰 생성 (관리자용)',
    description: '특정 사용자에게 사용할 쿠폰을 생성합니다.',
  })
  @ApiBody({ type: CreateCouponDto })
  @ApiResponse({
    status: 201,
    description: '쿠폰 생성 성공',
    type: CouponResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: '잘못된 요청 데이터',
  })
  create(@Body() createCouponDto: CreateCouponDto): Promise<Coupon> {
    return this.couponService.createCoupon(createCouponDto);
  }
}
