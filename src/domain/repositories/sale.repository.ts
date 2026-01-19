import { Sale, SaleStatus } from '../entities/sale';

export interface SaleFilters {
  startDate?: Date;
  endDate?: Date;
  status?: SaleStatus;
  userId?: number;
  customerId?: number;
  customerName?: string;
  saleNumber?: string;
  paymentMethod?: string;
  minAmount?: number;
  maxAmount?: number;
}

export interface SalePagination {
  page: number;
  limit: number;
}

export interface SaleSummary {
  totalSales: number;
  totalAmount: number;
  completedSales: number;
  cancelledSales: number;
  refundedSales: number;
  averageAmount: number;
}

export interface TopProduct {
  productId: number;
  productName: string;
  totalQuantity: number;
  totalAmount: number;
}

export interface SaleRepository {
  create(sale: Sale): Promise<Sale>;
  update(sale: Sale): Promise<Sale>;
  findById(id: number): Promise<Sale | null>;
  findBySaleNumber(saleNumber: string): Promise<Sale | null>;
  findAll(filters?: SaleFilters, pagination?: SalePagination): Promise<{ sales: Sale[]; total: number }>;
  delete(id: number): Promise<boolean>;
  
  // Business specific methods
  findByDateRange(startDate: Date, endDate: Date): Promise<Sale[]>;
  findByCustomer(customerId: number): Promise<Sale[]>;
  findByUser(userId: number): Promise<Sale[]>;
  getSalesSummary(startDate?: Date, endDate?: Date): Promise<SaleSummary>;
  getTopProducts(startDate?: Date, endDate?: Date, limit?: number): Promise<TopProduct[]>;
  getDailySales(date: Date): Promise<Sale[]>;
  getMonthlySales(year: number, month: number): Promise<Sale[]>;
  
  // Reports
  getSalesReport(filters?: SaleFilters): Promise<Sale[]>;
  getProductSalesReport(productId: number, startDate?: Date, endDate?: Date): Promise<Sale[]>;
  getUserSalesReport(userId: number, startDate?: Date, endDate?: Date): Promise<Sale[]>;
}