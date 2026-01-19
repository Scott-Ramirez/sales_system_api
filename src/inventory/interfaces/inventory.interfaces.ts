// Clean inventory types without domain conflicts
export interface InventoryFilters {
  productId?: number;
  type?: string;
  reason?: string;
  userId?: number;
  startDate?: Date;
  endDate?: Date;
  location?: string;
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface StockInfo {
  productId: number;
  currentStock: number;
  totalIn: number;
  totalOut: number;
  lastMovement?: Date;
}

export interface InventoryStats {
  totalMovements: number;
  totalProducts: number;
  lowStockProducts: number;
  totalValue: number;
}

export interface ProductAlert {
  productId: number;
  productName?: string;
  currentStock: number;
  minStock: number;
  isLowStock: boolean;
  isOutOfStock: boolean;
}

export interface MovementHistory {
  movements: any[];
  total: number;
  currentStock: number;
}