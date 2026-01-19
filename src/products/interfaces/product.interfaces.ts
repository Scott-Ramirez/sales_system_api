// Simplified interfaces to avoid domain conflicts
export interface ProductFilters {
  category_id?: number;
  brand?: string;
  is_active?: boolean;
  is_featured?: boolean;
  low_stock?: boolean;
  search?: string;
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
}

export interface ProductWithPagination {
  products: any[];
  total: number;
}

export interface StockUpdateData {
  stock: number;
  reason?: string;
}

export interface ProductCreateData {
  name: string;
  description?: string;
  barcode?: string;
  sku?: string;
  category_id: number;
  cost_price: number;
  sale_price: number;
  stock?: number;
  min_stock?: number;
  max_stock?: number;
  unit?: string;
  brand?: string;
  model?: string;
  color?: string;
  size?: string;
  weight?: number;
  is_active?: boolean;
  is_featured?: boolean;
}

export interface ProductUpdateData {
  name?: string;
  description?: string;
  barcode?: string;
  sku?: string;
  category_id?: number;
  cost_price?: number;
  sale_price?: number;
  stock?: number;
  min_stock?: number;
  max_stock?: number;
  unit?: string;
  brand?: string;
  model?: string;
  color?: string;
  size?: string;
  weight?: number;
  is_active?: boolean;
  is_featured?: boolean;
}