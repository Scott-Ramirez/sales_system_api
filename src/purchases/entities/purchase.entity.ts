import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Supplier } from '../../suppliers/entities/supplier.entity';
import { PurchaseItem } from './purchase-item.entity';

export enum PurchaseStatus {
  PENDING = 'pending',      // Pendiente
  APPROVED = 'approved',    // Aprobada
  ORDERED = 'ordered',      // Ordenada/Enviada al proveedor
  RECEIVED = 'received',    // Recibida
  CANCELLED = 'cancelled',  // Cancelada
}

@Entity('purchases')
export class Purchase {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  purchase_number: string;

  @Column()
  supplier_id: number;

  @ManyToOne(() => Supplier)
  @JoinColumn({ name: 'supplier_id' })
  supplier: Supplier;

  @Column({
    type: 'enum',
    enum: PurchaseStatus,
    default: PurchaseStatus.PENDING,
  })
  status: PurchaseStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  subtotal: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  tax_amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  total_amount: number;

  @Column({ type: 'date', nullable: true })
  order_date?: Date;

  @Column({ type: 'date', nullable: true })
  expected_date?: Date;

  @Column({ type: 'date', nullable: true })
  received_date?: Date;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ nullable: true })
  created_by?: number;

  @Column({ nullable: true })
  received_by?: number;

  @OneToMany(() => PurchaseItem, (item) => item.purchase, { cascade: true, eager: true })
  items: PurchaseItem[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Métodos de utilidad
  isPending(): boolean {
    return this.status === PurchaseStatus.PENDING;
  }

  isApproved(): boolean {
    return this.status === PurchaseStatus.APPROVED;
  }

  isOrdered(): boolean {
    return this.status === PurchaseStatus.ORDERED;
  }

  isReceived(): boolean {
    return this.status === PurchaseStatus.RECEIVED;
  }

  isCancelled(): boolean {
    return this.status === PurchaseStatus.CANCELLED;
  }

  canBeModified(): boolean {
    return this.status === PurchaseStatus.PENDING || this.status === PurchaseStatus.APPROVED;
  }

  canBeReceived(): boolean {
    return this.status === PurchaseStatus.ORDERED;
  }

  canBeCancelled(): boolean {
    return this.status !== PurchaseStatus.RECEIVED && this.status !== PurchaseStatus.CANCELLED;
  }

  getTotalItems(): number {
    return this.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  }

  calculateTotals(): void {
    const subtotal = this.items?.reduce((sum, item) => sum + item.getTotalPrice(), 0) || 0;
    this.subtotal = subtotal;
    this.tax_amount = subtotal * 0.18; // IGV 18%
    this.total_amount = subtotal + this.tax_amount;
  }

  toResponse() {
    return {
      id: this.id,
      purchase_number: this.purchase_number,
      supplier_id: this.supplier_id,
      supplier: this.supplier?.toResponse(),
      status: this.status,
      subtotal: Number(this.subtotal),
      tax_amount: Number(this.tax_amount),
      total_amount: Number(this.total_amount),
      order_date: this.order_date,
      expected_date: this.expected_date,
      received_date: this.received_date,
      notes: this.notes,
      created_by: this.created_by,
      received_by: this.received_by,
      items: this.items?.map(item => item.toResponse()) || [],
      created_at: this.created_at,
      updated_at: this.updated_at,
      total_items: this.getTotalItems(),
    };
  }
}