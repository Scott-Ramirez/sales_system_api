import { SaleItem } from '../entities/sale-item';

export interface SaleItemFilters {
  saleId?: number;
  productId?: number;
  productName?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface SaleItemRepository {
  create(saleItem: SaleItem): Promise<SaleItem>;
  update(saleItem: SaleItem): Promise<SaleItem>;
  findById(id: number): Promise<SaleItem | null>;
  findAll(filters?: SaleItemFilters): Promise<SaleItem[]>;
  findBySaleId(saleId: number): Promise<SaleItem[]>;
  findByProductId(productId: number): Promise<SaleItem[]>;
  delete(id: number): Promise<boolean>;
  deleteBySaleId(saleId: number): Promise<boolean>;
  
  // Business specific methods
  getTotalQuantitySold(productId: number, startDate?: Date, endDate?: Date): Promise<number>;
  getProductSalesHistory(productId: number, startDate?: Date, endDate?: Date): Promise<SaleItem[]>;
  getBestSellingProducts(startDate?: Date, endDate?: Date, limit?: number): Promise<{ productId: number; productName: string; totalQuantity: number; totalAmount: number }[]>;
}