import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Order } from './order.entity';

@Entity('order_coupons')
export class OrderCoupon {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  orderId!: string;

  @Column()
  couponId!: string;

  @Column()
  discountAmount!: number;

  @ManyToOne(() => Order)
  order!: Order;
}
