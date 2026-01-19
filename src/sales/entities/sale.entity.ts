import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { CashRegisterEntity } from '../../infrastructure/database/cash-register.entity';
import { UserEntity } from '../../infrastructure/database/user.entity';
import { SaleItemEntity } from './sale-item.entity';

export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  TRANSFER = 'transfer',
  YAPE = 'yape',
  PLIN = 'plin',
  MIXED = 'mixed',
}

export enum SaleStatus {
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

@Entity('sales')
@Index('idx_sale_number', ['sale_number'])
@Index('idx_cash_register', ['cash_register_id'])
@Index('idx_user', ['user_id'])
@Index('idx_date', ['created_at'])
@Index('idx_status', ['status'])
@Index('idx_payment_method', ['payment_method'])
@Index('idx_customer', ['customer_name', 'customer_phone'])
@Index('idx_register_status_date', ['cash_register_id', 'status', 'created_at'])
export class SaleEntity {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  sale_number: string;

  @Column({ type: 'int', unsigned: true })
  cash_register_id: number;

  @ManyToOne(() => CashRegisterEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'cash_register_id' })
  cash_register: CashRegisterEntity;

  @Column({ type: 'int', unsigned: true })
  user_id: number;

  @ManyToOne(() => UserEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  // Montos
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  subtotal: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  tax: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  // Pago
  @Column({
    type: 'enum',
    enum: PaymentMethod,
  })
  payment_method: PaymentMethod;

  @Column({ 
    type: 'json',
    nullable: true,
    comment: 'Detalles adicionales del pago'
  })
  payment_details: any;

  // Cliente (opcional)
  @Column({ type: 'varchar', length: 100, nullable: true })
  customer_name: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  customer_phone: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  customer_email: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  customer_document: string;

  // Estado
  @Column({
    type: 'enum',
    enum: SaleStatus,
    default: SaleStatus.COMPLETED,
  })
  status: SaleStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @OneToMany(() => SaleItemEntity, item => item.sale)
  items: SaleItemEntity[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}