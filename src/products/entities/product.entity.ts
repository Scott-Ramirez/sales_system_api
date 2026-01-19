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
import { CategoryEntity } from '../../infrastructure/database/category.entity';
import { ProductImageEntity } from './product-image.entity';

export enum ProductUnit {
  UNIT = 'unit',
  LITER = 'liter',
  KG = 'kg',
  PACK = 'pack',
  BOX = 'box',
  BOTTLE = 'bottle',
}

@Entity('products')
@Index('idx_name', ['name'])
@Index('idx_barcode', ['barcode'])
@Index('idx_sku', ['sku'])
@Index('idx_category', ['category_id'])
@Index('idx_active', ['is_active'])
@Index('idx_stock', ['stock'])
@Index('idx_brand', ['brand'])
@Index('idx_category_active_stock', ['category_id', 'is_active', 'stock'])
@Index('idx_search', ['name', 'description', 'brand', 'model'], { fulltext: true })
export class Product {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 100, unique: true, nullable: true })
  barcode: string;

  @Column({ type: 'varchar', length: 50, unique: true, nullable: true })
  sku: string;

  @Column({ type: 'int', unsigned: true })
  category_id: number;

  @ManyToOne(() => CategoryEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' })
  category: CategoryEntity;

  // Precios
  @Column({ 
    type: 'decimal', 
    precision: 10, 
    scale: 2,
    comment: 'Precio de costo'
  })
  cost_price: number;

  @Column({ 
    type: 'decimal', 
    precision: 10, 
    scale: 2,
    comment: 'Precio de venta'
  })
  sale_price: number;

  // Inventario
  @Column({ 
    type: 'int', 
    default: 0,
    comment: 'Stock actual'
  })
  stock: number;

  @Column({ 
    type: 'int', 
    default: 5,
    comment: 'Stock mínimo para alerta'
  })
  min_stock: number;

  @Column({ 
    type: 'int', 
    nullable: true,
    comment: 'Stock máximo'
  })
  max_stock: number;

  // Atributos
  @Column({
    type: 'enum',
    enum: ProductUnit,
    default: ProductUnit.UNIT,
  })
  unit: ProductUnit;

  @Column({ type: 'varchar', length: 100, nullable: true })
  brand: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  model: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  color: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  size: string;

  @Column({ 
    type: 'decimal', 
    precision: 8, 
    scale: 2, 
    nullable: true,
    comment: 'Peso en kg'
  })
  weight: number;

  // Estado
  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ 
    type: 'boolean', 
    default: false,
    comment: 'Producto destacado'
  })
  is_featured: boolean;

  // Metadatos
  @Column({ 
    type: 'json', 
    nullable: true,
    comment: 'Etiquetas adicionales'
  })
  tags: any;

  @OneToMany(() => ProductImageEntity, image => image.product)
  images: ProductImageEntity[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}