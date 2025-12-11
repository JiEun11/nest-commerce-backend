import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { UserModule } from './modules/user/user.module';

import { ProductModule } from './modules/product/product.module';
import { CouponModule } from './modules/coupon/coupon.module';
import { OrderModule } from './modules/order/order.module';
import { AuthModule } from './modules/auth/auth.module';

import { User } from './modules/user/entities/user.entity';
import { Product } from './modules/product/entities/product.entity';
import { Coupon } from './modules/coupon/entities/coupon.entity';
import { Order } from './modules/order/entities/order.entity';
import { OrderItem } from './modules/order/entities/order-item.entity';
import { OrderCoupon } from './modules/order/entities/order-coupon.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT),
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      entities: [User, Product, Coupon, Order, OrderItem, OrderCoupon],
      autoLoadEntities: true,
      synchronize: true,
      logging: true,
    }),
    UserModule,
    ProductModule,
    CouponModule,
    OrderModule,
    AuthModule,
  ],
  controllers: [AppController],
})
export class AppModule { }
