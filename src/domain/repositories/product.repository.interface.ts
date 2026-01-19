import { Product } from '../entities/product.entity';

export interface ProductRepository {
  findAll(filters?: ProductFilters): Promise<{ products: Product[]; total: number }>;
  findById(id: number): Promise<Product | null>;
  findByBarcode(barcode: string): Promise<Product | null>;
  findBySku(sku: string): Promise<Product | null>;
  findByName(name: string): Promise<Product | null>;
  findByCategoryId(category_id: number): Promise<Product[]>;
  findLowStock(): Promise<Product[]>;
  findOutOfStock(): Promise<Product[]>;
  findFeatured(): Promise<Product[]>;
  search(query: string, filters?: ProductFilters): Promise<{ products: Product[]; total: number }>;
  save(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product>;
  update(id: number, productData: Partial<Product>): Promise<Product | null>;
  updateStock(id: number, newStock: number): Promise<Product | null>;
  delete(id: number): Promise<boolean>;
  exists(barcode?: string, sku?: string, excludeId?: number): Promise<boolean>;
}

export interface ProductFilters {
  category_id?: number;
  brand?: string;
  is_active?: boolean;
  is_featured?: boolean;
  low_stock?: boolean;
  page?: number;
  limit?: number;
}