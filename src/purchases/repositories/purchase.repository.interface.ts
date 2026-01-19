import { Purchase, PurchaseStatus } from '../entities/purchase.entity';
import { PurchaseItem } from '../entities/purchase-item.entity';

export interface CreatePurchaseData {
  purchase_number: string;
  supplier_id: number;
  order_date?: Date;
  expected_date?: Date;
  notes?: string;
  created_by?: number;
  items: CreatePurchaseItemData[];
}

export interface CreatePurchaseItemData {
  product_id: number;
  product_name: string;
  product_sku?: string;
  quantity: number;
  unit_price: number;
  supplier_price?: number | null;
  notes?: string;
}

export interface UpdatePurchaseData {
  supplier_id?: number;
  status?: PurchaseStatus;
  order_date?: Date;
  expected_date?: Date;
  received_date?: Date;
  notes?: string;
  received_by?: number;
}

export interface PurchaseFilters {
  status?: PurchaseStatus;
  supplier_id?: number;
  created_by?: number;
  date_from?: Date;
  date_to?: Date;
  search?: string; // Buscar en purchase_number, notes
}

export interface ReceiveItemData {
  item_id: number;
  received_quantity: number;
}

export interface PurchaseRepository {
  findAll(filters?: PurchaseFilters): Promise<Purchase[]>;
  findById(id: number): Promise<Purchase | null>;
  findByPurchaseNumber(purchaseNumber: string): Promise<Purchase | null>;
  findBySupplier(supplierId: number): Promise<Purchase[]>;
  findByStatus(status: PurchaseStatus): Promise<Purchase[]>;
  create(purchaseData: CreatePurchaseData): Promise<Purchase>;
  update(id: number, purchaseData: UpdatePurchaseData): Promise<Purchase | null>;
  delete(id: number): Promise<boolean>;
  generatePurchaseNumber(): Promise<string>;
  
  // Purchase Items
  addItem(purchaseId: number, itemData: CreatePurchaseItemData): Promise<PurchaseItem>;
  updateItem(itemId: number, itemData: Partial<CreatePurchaseItemData>): Promise<PurchaseItem | null>;
  removeItem(itemId: number): Promise<boolean>;
  receiveItems(purchaseId: number, items: ReceiveItemData[]): Promise<Purchase | null>;
  
  // Statistics
  getPurchasesByDateRange(startDate: Date, endDate: Date): Promise<Purchase[]>;
  getTotalPurchaseAmount(filters?: PurchaseFilters): Promise<number>;
  countByStatus(status: PurchaseStatus): Promise<number>;
  getPendingPurchases(): Promise<Purchase[]>;
  getOverduePurchases(): Promise<Purchase[]>;
}