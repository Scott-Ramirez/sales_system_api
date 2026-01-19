import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { UserEntity } from './user.entity';
import { SaleEntity } from './sale.entity';

export enum CashRegisterStatus {
  OPEN = 'open',
  CLOSED = 'closed',
}

@Entity('cash_registers')
@Index('idx_user', ['user_id'])
@Index('idx_status', ['status'])
@Index('idx_opened', ['opened_at'])
@Index('idx_user_date', ['user_id', 'opened_at'])
export class CashRegisterEntity {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'int', unsigned: true })
  user_id: number;

  @ManyToOne(() => UserEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  // Montos
  @Column({ 
    type: 'decimal', 
    precision: 10, 
    scale: 2, 
    default: 0,
    comment: 'Monto inicial'
  })
  opening_amount: number;

  @Column({ 
    type: 'decimal', 
    precision: 10, 
    scale: 2,
    nullable: true,
    comment: 'Monto final contado'
  })
  closing_amount: number;

  @Column({ 
    type: 'decimal', 
    precision: 10, 
    scale: 2,
    nullable: true,
    comment: 'Monto esperado según ventas'
  })
  expected_amount: number;

  @Column({ 
    type: 'decimal', 
    precision: 10, 
    scale: 2,
    nullable: true,
    comment: 'Diferencia (closing - expected)'
  })
  difference: number;

  // Desglose de efectivo al cerrar
  @Column({ 
    type: 'json',
    nullable: true,
    comment: 'Desglose de billetes y monedas'
  })
  cash_breakdown: any;

  // Fechas
  @CreateDateColumn()
  opened_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  closed_at: Date;

  // Estado
  @Column({
    type: 'enum',
    enum: CashRegisterStatus,
    default: CashRegisterStatus.OPEN,
  })
  status: CashRegisterStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @OneToMany(() => SaleEntity, sale => sale.cash_register)
  sales: SaleEntity[];
}