import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export enum CashRegisterStatus {
  CLOSED = 'closed',
  OPEN = 'open',
  SUSPENDED = 'suspended',
}

export enum MovementType {
  OPENING = 'opening',
  SALE = 'sale',
  EXPENSE = 'expense',
  INCOME = 'income',
  WITHDRAWAL = 'withdrawal',
  DEPOSIT = 'deposit',
  CLOSING = 'closing',
}

@Entity('cash_registers')
@Index('idx_user', ['user_id'])
@Index('idx_status', ['status'])
export class CashRegister {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255 })
  location: string;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({
    type: 'enum',
    enum: CashRegisterStatus,
    default: CashRegisterStatus.CLOSED,
  })
  status: CashRegisterStatus;

  @Column({ name: 'opening_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  openingAmount: number;

  @Column({ name: 'current_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  currentAmount: number;

  @Column({ name: 'expected_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  expectedAmount: number;

  @Column({ name: 'total_sales', type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalSales: number;

  @Column({ name: 'total_expenses', type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalExpenses: number;

  @Column({ name: 'total_withdrawals', type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalWithdrawals: number;

  @Column({ name: 'total_deposits', type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalDeposits: number;

  @Column({ name: 'opened_at', type: 'datetime' })
  openedAt: Date;

  @Column({ name: 'closed_at', type: 'datetime', nullable: true })
  closedAt?: Date;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @OneToMany(() => CashMovement, movement => movement.cashRegister)
  movements: CashMovement[];
}

@Entity('cash_movements')
@Index('idx_cash_register', ['cashRegisterId'])
@Index('idx_type', ['type'])
export class CashMovement {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'cash_register_id' })
  cashRegisterId: number;

  @Column({
    type: 'enum',
    enum: MovementType,
  })
  type: MovementType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  reference?: string;

  @Column({ name: 'user_id' })
  userId: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => CashRegister, cashRegister => cashRegister.movements)
  @JoinColumn({ name: 'cash_register_id' })
  cashRegister: CashRegister;
}