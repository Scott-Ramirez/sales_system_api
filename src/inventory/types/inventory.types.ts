// Simple interfaces to resolve type issues
export interface InventoryMovementFilters {
  productId?: number;
  type?: string;
  reason?: string;
  userId?: number;
  startDate?: Date;
  endDate?: Date;
  location?: string;
}

export interface InventoryMovementPagination {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface InventoryStats {
  totalMovements: number;
  totalProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  topMovements: Array<{
    productId: number;
    totalQuantity: number;
    movementCount: number;
  }>;
}

export interface ProductMovementSummary {
  productId: number;
  productName?: string;
  currentStock: number;
  totalIn: number;
  totalOut: number;
  lastMovement?: Date;
  isLowStock?: boolean;
}