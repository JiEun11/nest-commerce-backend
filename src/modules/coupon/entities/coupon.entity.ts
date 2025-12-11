import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';

export enum CouponType {
  PERCENT = 'PERCENT', // 정률
  FIXED = 'FIXED', // 정액
}

@Entity('coupons')
export class Coupon {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'enum', enum: CouponType })
  type!: CouponType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  value!: number;

  @Column({ default: true })
  isActive!: boolean;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  minOrderAmount!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  maxDiscount!: number;

  @Column({ type: 'text', array: true, default: [] })
  applicableCategories!: string[];
}
