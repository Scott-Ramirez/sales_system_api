import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ProductEntity } from './product.entity';
import { UserEntity } from './user.entity';

export enum MovementType {
  ENTRY = 'entry',
  EXIT = 'exit',
  ADJUSTMENT = 'adjustment',
  RETURN = 'return',
  DAMAGED = 'damaged',
}

export enum ReferenceType {
  SALE = 'sale',
  PURCHASE = 'purchase',
  ADJUSTMENT = 'adjustment',
  TRANSFER = 'transfer',
}

@Entity('inventory_movements')
@Index('idx_product', ['product_id'])
@Index('idx_type', ['movement_type'])
@Index('idx_date', ['created_at'])
@Index('idx_product_date', ['product_id', 'created_at'])
@Index('idx_user', ['user_id'])
export class InventoryMovementEntity {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'int', unsigned: true })
  product_id: number;

  @ManyToOne(() => ProductEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'product_id' })
  product: ProductEntity;

  @Column({
    type: 'enum',
    enum: MovementType,
  })
  movement_type: MovementType;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'int' })
  previous_stock: number;

  @Column({ type: 'int' })
  new_stock: number;

  @Column({ type: 'varchar', length: 200, nullable: true })
  reason: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({
    type: 'enum',
    enum: ReferenceType,
    default: ReferenceType.ADJUSTMENT,
  })
  reference_type: ReferenceType;

  @Column({ 
    type: 'int', 
    unsigned: true,
    nullable: true,
    comment: 'ID de venta, compra, etc.'
  })
  reference_id: number;

  @Column({ type: 'int', unsigned: true })
  user_id: number;

  @ManyToOne(() => UserEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @CreateDateColumn()
  created_at: Date;
}