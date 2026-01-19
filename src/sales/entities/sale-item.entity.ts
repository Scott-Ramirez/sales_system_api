import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { SaleEntity } from './sale.entity';
import { ProductEntity } from '../../infrastructure/database/product.entity';

@Entity('sale_items')
@Index('idx_sale', ['sale_id'])
@Index('idx_product', ['product_id'])
@Index('idx_date', ['created_at'])
export class SaleItemEntity {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'int', unsigned: true })
  sale_id: number;

  @ManyToOne(() => SaleEntity, sale => sale.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sale_id' })
  sale: SaleEntity;

  @Column({ type: 'int', unsigned: true })
  product_id: number;

  @ManyToOne(() => ProductEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'product_id' })
  product: ProductEntity;

  // Datos del producto al momento de la venta
  @Column({ type: 'varchar', length: 200 })
  product_name: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  product_sku: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  product_barcode: string;

  // Cantidades y precios
  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  unit_price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  subtotal: number;

  @CreateDateColumn()
  created_at: Date;
}