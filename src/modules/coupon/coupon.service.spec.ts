import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CouponService } from './coupon.service';
import { Coupon } from './entities/coupon.entity';

describe('CouponService', () => {
  let service: CouponService;
  let repository: jest.Mocked<Repository<Coupon>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CouponService,
        {
          provide: getRepositoryToken(Coupon),
          useValue: {
            find: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CouponService>(CouponService);
    repository = module.get(getRepositoryToken(Coupon));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
