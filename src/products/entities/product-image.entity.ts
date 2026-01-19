import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ProductEntity } from '../../infrastructure/database/product.entity';

@Entity('product_images')
@Index('idx_product', ['product_id'])
@Index('idx_primary', ['product_id', 'is_primary'])
export class ProductImageEntity {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'int', unsigned: true })
  product_id: number;

  @ManyToOne(() => ProductEntity, product => product.images, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: ProductEntity;

  @Column({ 
    type: 'varchar', 
    length: 500,
    comment: 'Ruta relativa: uploads/products/...'
  })
  image_path: string;

  @Column({ 
    type: 'varchar', 
    length: 500,
    comment: 'URL completa de acceso'
  })
  image_url: string;

  @Column({ type: 'boolean', default: false })
  is_primary: boolean;

  @Column({ type: 'int', default: 0 })
  sort_order: number;

  @Column({ 
    type: 'int', 
    nullable: true,
    comment: 'Tamaño en bytes'
  })
  file_size: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  mime_type: string;

  @CreateDateColumn()
  created_at: Date;
}