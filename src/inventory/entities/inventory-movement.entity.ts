import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, Index } from 'typeorm';
import { UserEntity } from '../../infrastructure/database/user.entity';
import { ProductEntity } from '../../infrastructure/database/product.entity';

export enum MovementType {
  IN = 'in',
  OUT = 'out', 
  ENTRY = 'entry',
  EXIT = 'exit',
  ADJUSTMENT = 'adjustment',
  TRANSFER = 'transfer',
  DAMAGE = 'damage',
  EXPIRED = 'expired',
  LOSS = 'loss',
  RETURN = 'return',
}

export enum MovementReason {
  PURCHASE = 'purchase',
  SALE = 'sale',
  ADJUSTMENT = 'adjustment',
  MANUAL_ADJUSTMENT = 'manual_adjustment',
  INVENTORY_COUNT = 'inventory_count',
  DAMAGE_REPORT = 'damage_report',
  EXPIRATION = 'expiration',
  CUSTOMER_RETURN = 'customer_return',
  SUPPLIER_RETURN = 'supplier_return',
  TRANSFER_IN = 'transfer_in',
  TRANSFER_OUT = 'transfer_out',
  TRANSFER = 'transfer',
  DAMAGE = 'damage',
  EXPIRED = 'expired',
  LOSS = 'loss',
  RETURN = 'return',
  INITIAL_STOCK = 'initial_stock',
}

@Entity('inventory_movements')
@Index('idx_product_date', ['productId', 'createdAt'])
@Index('idx_type_date', ['type', 'createdAt'])
@Index('idx_reason_date', ['reason', 'createdAt'])
@Index('idx_user_date', ['userId', 'createdAt'])
@Index('idx_reference', ['referenceType', 'referenceId'])
export class InventoryMovementEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'product_id' })
  productId: number;

  @Column({
    type: 'enum',
    enum: MovementType,
  })
  type: MovementType;

  @Column({
    type: 'enum',
    enum: MovementReason,
  })
  reason: MovementReason;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ name: 'previous_quantity', type: 'int' })
  previousQuantity: number;

  @Column({ name: 'new_quantity', type: 'int' })
  newQuantity: number;

  @Column({ name: 'unit_cost', type: 'decimal', precision: 10, scale: 2, nullable: true })
  unitCost?: number;

  @Column({ name: 'total_cost', type: 'decimal', precision: 10, scale: 2, nullable: true })
  totalCost?: number;

  @Column({ name: 'reference_id', nullable: true })
  referenceId?: number;

  @Column({ name: 'reference_type', type: 'varchar', length: 50, nullable: true })
  referenceType?: string;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  location?: string;

  @Column({ name: 'batch_number', type: 'varchar', length: 100, nullable: true })
  batchNumber?: string;

  @Column({ name: 'expiration_date', type: 'date', nullable: true })
  expirationDate?: Date;

  @Column({ name: 'user_id' })
  userId: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => ProductEntity, { eager: true })
  @JoinColumn({ name: 'product_id' })
  product: ProductEntity;

  @ManyToOne(() => UserEntity, { eager: true })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;
}

// Export alias for compatibility
export { InventoryMovementEntity as InventoryMovement };