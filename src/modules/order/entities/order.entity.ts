import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { OrderItem } from './order-item.entity';
import { OrderCoupon } from './order-coupon.entity';

export enum OrderStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @Column('decimal', { precision: 12, scale: 2 })
  originalAmount!: number;

  @Column('decimal', { precision: 12, scale: 2, default: 0 })
  discountAmount!: number;

  @Column('decimal', { precision: 12, scale: 2 })
  totalAmount!: number;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.COMPLETED })
  status!: OrderStatus;

  @ManyToOne(() => User)
  user!: User;

  @OneToMany(() => OrderItem, (item) => item.order)
  items!: OrderItem[];

  @OneToMany(() => OrderCoupon, (coupon) => coupon.order)
  appliedCoupons!: OrderCoupon[];
}
