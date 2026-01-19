import { InventoryMovement, MovementType, MovementReason } from '../entities/inventory-movement';

export interface InventoryMovementFilters {
  productId?: number;
  type?: MovementType;
  reason?: MovementReason;
  userId?: number;
  location?: string;
  startDate?: Date;
  endDate?: Date;
  referenceId?: number;
  referenceType?: string;
  batchNumber?: string;
}

export interface InventoryMovementPagination {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface InventoryStats {
  totalEntries: number;
  totalExits: number;
  totalAdjustments: number;
  totalTransfers: number;
  netMovement: number;
  valueMovement: number;
}

export interface ProductMovementSummary {
  productId: number;
  productName: string;
  currentStock: number;
  totalEntries: number;
  totalExits: number;
  netMovement: number;
  lastMovementDate: Date;
  averageCost: number;
}

export interface InventoryMovementRepository {
  create(movement: InventoryMovement): Promise<InventoryMovement>;
  findById(id: number): Promise<InventoryMovement | null>;
  findAll(filters?: InventoryMovementFilters, pagination?: InventoryMovementPagination): Promise<{ movements: InventoryMovement[]; total: number }>;
  findByProduct(productId: number, limit?: number): Promise<InventoryMovement[]>;
  findByUser(userId: number, limit?: number): Promise<InventoryMovement[]>;
  findByDateRange(startDate: Date, endDate: Date): Promise<InventoryMovement[]>;
  delete(id: number): Promise<boolean>;
  
  // Business specific methods
  getProductMovementHistory(productId: number, startDate?: Date, endDate?: Date): Promise<InventoryMovement[]>;
  getMovementsByType(type: MovementType, startDate?: Date, endDate?: Date): Promise<InventoryMovement[]>;
  getMovementsByReason(reason: MovementReason, startDate?: Date, endDate?: Date): Promise<InventoryMovement[]>;
  
  // Analytics and Reports
  getInventoryStats(startDate?: Date, endDate?: Date): Promise<InventoryStats>;
  getProductMovementSummary(startDate?: Date, endDate?: Date): Promise<ProductMovementSummary[]>;
  getLowStockAlerts(threshold: number): Promise<ProductMovementSummary[]>;
  getExpiredProductsReport(): Promise<InventoryMovement[]>;
  
  // Batch operations
  createBulkMovements(movements: InventoryMovement[]): Promise<InventoryMovement[]>;
  adjustInventoryForProduct(productId: number, newQuantity: number, reason: MovementReason, userId: number, notes?: string): Promise<InventoryMovement>;
  
  // Audit and tracking
  getMovementsByReference(referenceType: string, referenceId: number): Promise<InventoryMovement[]>;
  getRecentMovements(limit: number): Promise<InventoryMovement[]>;
  getUserMovementSummary(userId: number, startDate?: Date, endDate?: Date): Promise<{ user: any; movements: number; totalValue: number }>;
  
  // Stock calculation helpers
  calculateCurrentStock(productId: number): Promise<number>;
  calculateStockAtDate(productId: number, date: Date): Promise<number>;
  getStockMovementTrend(productId: number, days: number): Promise<{ date: string; quantity: number; movement: number }[]>;
}