import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Purchase } from './purchase.entity';

@Entity('purchase_items')
export class PurchaseItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  purchase_id: number;

  @ManyToOne(() => Purchase, (purchase) => purchase.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'purchase_id' })
  purchase: Purchase;

  @Column()
  product_id: number;

  @Column({ length: 100 })
  product_name: string;

  @Column({ length: 50, nullable: true })
  product_sku?: string;

  @Column({ type: 'decimal', precision: 8, scale: 2 })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  unit_price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  supplier_price?: number; // Precio específico del proveedor

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ type: 'decimal', precision: 8, scale: 2, default: 0 })
  received_quantity: number;

  // Métodos de utilidad
  getTotalPrice(): number {
    return Number(this.quantity) * Number(this.unit_price);
  }

  getReceivedValue(): number {
    return Number(this.received_quantity) * Number(this.unit_price);
  }

  isFullyReceived(): boolean {
    return Number(this.received_quantity) >= Number(this.quantity);
  }

  isPartiallyReceived(): boolean {
    return Number(this.received_quantity) > 0 && Number(this.received_quantity) < Number(this.quantity);
  }

  getPendingQuantity(): number {
    return Number(this.quantity) - Number(this.received_quantity);
  }

  getReceivedPercentage(): number {
    if (Number(this.quantity) === 0) return 0;
    return (Number(this.received_quantity) / Number(this.quantity)) * 100;
  }

  toResponse() {
    return {
      id: this.id,
      purchase_id: this.purchase_id,
      product_id: this.product_id,
      product_name: this.product_name,
      product_sku: this.product_sku,
      quantity: Number(this.quantity),
      unit_price: Number(this.unit_price),
      supplier_price: this.supplier_price ? Number(this.supplier_price) : null,
      total_price: this.getTotalPrice(),
      notes: this.notes,
      received_quantity: Number(this.received_quantity),
      pending_quantity: this.getPendingQuantity(),
      received_percentage: this.getReceivedPercentage(),
      is_fully_received: this.isFullyReceived(),
      is_partially_received: this.isPartiallyReceived(),
    };
  }
}