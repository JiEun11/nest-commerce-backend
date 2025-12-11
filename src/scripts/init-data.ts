import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';

import { UserService } from '../modules/user/user.service';
import { ProductService } from '../modules/product/product.service';
import { CouponService } from '../modules/coupon/coupon.service';
import { ProductCategory } from '../modules/product/entities/product.entity';
import { CouponType } from '../modules/coupon/entities/coupon.entity';

/**
 * @description 초기 데이터 생성 스크립트
 * 실행 방법 : npm run init-data
 *
 *  생성되는 데이터:
 * - 테스트 사용자 3명
 * - 상품 10개 (카테고리별)
 * - 쿠폰 6개 (사용자별, 타입별)
 */
async function bootstrap() {
  console.log('초기 데이터 생성');

  const app = await NestFactory.createApplicationContext(AppModule);

  const userService = app.get(UserService);
  const productService = app.get(ProductService);
  const couponService = app.get(CouponService);

  try {
    // NOTE: 테스트 사용자 생성
    const users = [];
    try {
      const user1 = await userService.createUser({
        loginId: 'testuser1',
        email: 'testuser1@example.com',
        name: '테스트유저1',
        password: 'password1234',
      });
      users.push(user1);
      console.log(`사용자 1 생성 완료 - ${user1.name} ${user1.loginId}`);
    } catch (error) {
      console.log(
        'testuser1 생성 실패 - 이미 존재하는 사용자일 수 있습니다. -> ',
        error,
      );
    }

    try {
      const user2 = await userService.createUser({
        loginId: 'testuser2',
        email: 'testuser2@example.com',
        name: '테스트유저2',
        password: 'password1234',
      });
      users.push(user2);
      console.log(`사용자 2 생성 완료 - ${user2.name} ${user2.loginId}`);
    } catch (error) {
      console.log(
        'testuser2 생성 실패 - 이미 존재하는 사용자일 수 있습니다. -> ',
        error,
      );
    }

    try {
      const user3 = await userService.createUser({
        loginId: 'testuser3',
        email: 'testuser3@example.com',
        name: '테스트유저3',
        password: 'password1234',
      });
      users.push(user3);
      console.log(`사용자 3 생성 완료 - ${user3.name} ${user3.loginId}`);
    } catch (error) {
      console.log(
        'testuser3 생성 실패 - 이미 존재하는 사용자일 수 있습니다. -> ',
        error,
      );
    }

    // NOTE: 기존 사용자 조회
    if (users.length === 0) {
      const existingUser1 = await userService.findByLoginId('testuser1');
      const existingUser2 = await userService.findByLoginId('testuser2');
      const existingUser3 = await userService.findByLoginId('testuser3');

      if (existingUser1) users.push(existingUser1);
      if (existingUser2) users.push(existingUser2);
      if (existingUser3) users.push(existingUser3);
    }

    console.log(`총 ${users.length}명 사용자 준비 완료.`);

    // NOTE: 상품 생성 (상품 카테고리 별)
    const products = [
      // ELECTRONICS
      {
        name: 'iPhone 15 Pro',
        price: 1490000,
        stock: 50,
        category: ProductCategory.ELECTRONICS,
      },
      {
        name: 'MacBook Pro 14',
        price: 2590000,
        stock: 30,
        category: ProductCategory.ELECTRONICS,
      },
      {
        name: 'AirPods Pro 2',
        price: 359000,
        stock: 100,
        category: ProductCategory.ELECTRONICS,
      },
      {
        name: 'iPad Air',
        price: 929000,
        stock: 40,
        category: ProductCategory.ELECTRONICS,
      },

      // CLOTHING
      {
        name: '겨울 롱패딩',
        price: 189000,
        stock: 80,
        category: ProductCategory.CLOTHING,
      },
      {
        name: '청바지',
        price: 79000,
        stock: 120,
        category: ProductCategory.CLOTHING,
      },
      {
        name: '니트 스웨터',
        price: 59000,
        stock: 150,
        category: ProductCategory.CLOTHING,
      },

      // HOME
      {
        name: '공기청정기',
        price: 459000,
        stock: 35,
        category: ProductCategory.HOME,
      },
      {
        name: '무선 청소기',
        price: 589000,
        stock: 45,
        category: ProductCategory.HOME,
      },
      {
        name: 'LED 스탠드',
        price: 89000,
        stock: 60,
        category: ProductCategory.HOME,
      },
    ];

    for (const productItem of products) {
      try {
        const product = await productService.create(productItem);
        console.log(`상품 생성 완료 - ${product.name} (${product.category})`);
      } catch (error) {
        console.log(
          `${productItem.name} 생성 실패 (이미 존재할 수 있음) -> `,
          error,
        );
      }
    }

    console.log(`\n총 ${products.length}개의 상품 생성 완료\n`);

    // 쿠폰 생성 (사용자별)

    if (users.length > 0) {
      const coupons = [
        // testuser1의 쿠폰
        {
          userId: users[0].id,
          type: CouponType.PERCENT,
          value: 10, // 10% 할인
          minOrderAmount: 100000,
          maxDiscount: 50000,
          applicableCategories: [], // 모든 카테고리 적용
        },
        {
          userId: users[0].id,
          type: CouponType.FIXED,
          value: 20000, // 20,000원 할인
          minOrderAmount: 150000,
          maxDiscount: 20000,
          applicableCategories: [ProductCategory.ELECTRONICS],
        },

        // testuser2의 쿠폰
        {
          userId: users[1]?.id || users[0].id,
          type: CouponType.PERCENT,
          value: 15, // 15% 할인
          minOrderAmount: 200000,
          maxDiscount: 100000,
          applicableCategories: [ProductCategory.ELECTRONICS],
        },
        {
          userId: users[1]?.id || users[0].id,
          type: CouponType.FIXED,
          value: 10000, // 10,000원 할인
          minOrderAmount: 50000,
          maxDiscount: 10000,
          applicableCategories: [ProductCategory.CLOTHING],
        },

        // testuser3의 쿠폰
        {
          userId: users[2]?.id || users[0].id,
          type: CouponType.PERCENT,
          value: 20, // 20% 할인
          minOrderAmount: 300000,
          maxDiscount: 150000,
          applicableCategories: [],
        },
        {
          userId: users[2]?.id || users[0].id,
          type: CouponType.FIXED,
          value: 30000, // 30,000원 할인
          minOrderAmount: 100000,
          maxDiscount: 30000,
          applicableCategories: [ProductCategory.HOME],
        },
      ];

      for (const couponData of coupons) {
        try {
          const coupon = await couponService.createCoupon(couponData);
          const categoryText =
            coupon.applicableCategories.length === 0
              ? 'all'
              : coupon.applicableCategories.join(', ');
          const discountText =
            coupon.type === CouponType.PERCENT
              ? `${coupon.value}% 할인`
              : `${coupon.value}원 할인`;
          console.log(
            `쿠폰 생성 완료 - 사용자: ${coupon.userId}, 할인: ${discountText}, 적용 카테고리: ${categoryText}`,
          );
        } catch (error) {
          console.log('쿠폰 생성 실패 -> ', error);
        }
      }

      console.log(`\n총 ${coupons.length}개의 쿠폰 생성 완료\n`);

      // 생성된 데이터 요약
      console.log('='.repeat(50));
      console.log('초기 데이터 생성 완료 요약\n');
      console.log(`사용자 수: ${users.length}`);
      console.log(`상품 수: ${products.length}`);
      console.log(`쿠폰 수: ${coupons.length}`);
      console.log(' 이제 다음 명령으로 서버를 시작하세요:');
      console.log(' docker-compose up\n');
      console.log(' API 문서: http://localhost:3000/api/docs');
      console.log('='.repeat(50));
    }
  } catch (error) {
    console.log('데이터 생성 중 오류 발생:', error);
    throw error;
  } finally {
    await app.close();
  }
}

bootstrap();
