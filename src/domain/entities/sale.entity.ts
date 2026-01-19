export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card', 
  TRANSFER = 'transfer',
  YAPE = 'yape',
  PLIN = 'plin',
  MIXED = 'mixed',
}

export enum SaleStatus {
  COMPLETED = 'completed',
  CANCELLED = 'cancelled', 
  REFUNDED = 'refunded',
}

export class Sale {
  constructor(
    public readonly id: number,
    public readonly sale_number: string,
    public readonly cash_register_id: number,
    public readonly user_id: number,
    public readonly subtotal: number,
    public readonly tax: number,
    public readonly discount: number,
    public readonly total: number,
    public readonly payment_method: PaymentMethod,
    public readonly payment_details: any,
    public readonly customer_name: string | null,
    public readonly customer_phone: string | null,
    public readonly customer_email: string | null,
    public readonly customer_document: string | null,
    public readonly status: SaleStatus,
    public readonly notes: string | null,
    public readonly created_at: Date,
    public readonly updated_at: Date,
  ) {}

  static create(data: {
    sale_number: string;
    cash_register_id: number;
    user_id: number;
    subtotal: number;
    tax?: number;
    discount?: number;
    total: number;
    payment_method: PaymentMethod;
    payment_details?: any;
    customer_name?: string;
    customer_phone?: string;
    customer_email?: string;
    customer_document?: string;
    notes?: string;
  }) {
    return new Sale(
      0,
      data.sale_number,
      data.cash_register_id,
      data.user_id,
      data.subtotal,
      data.tax || 0,
      data.discount || 0,
      data.total,
      data.payment_method,
      data.payment_details || null,
      data.customer_name || null,
      data.customer_phone || null,
      data.customer_email || null,
      data.customer_document || null,
      SaleStatus.COMPLETED,
      data.notes || null,
      new Date(),
      new Date(),
    );
  }

  isCompleted(): boolean {
    return this.status === SaleStatus.COMPLETED;
  }

  isCancelled(): boolean {
    return this.status === SaleStatus.CANCELLED;
  }

  isRefunded(): boolean {
    return this.status === SaleStatus.REFUNDED;
  }

  getTotalWithoutTax(): number {
    return this.total - this.tax;
  }

  getEffectiveDiscount(): number {
    return this.subtotal > 0 ? (this.discount / this.subtotal) * 100 : 0;
  }
}

export class SaleItem {
  constructor(
    public readonly id: number,
    public readonly sale_id: number,
    public readonly product_id: number,
    public readonly product_name: string,
    public readonly product_sku: string | null,
    public readonly product_barcode: string | null,
    public readonly quantity: number,
    public readonly unit_price: number,
    public readonly discount: number,
    public readonly subtotal: number,
    public readonly created_at: Date,
  ) {}

  static create(data: {
    sale_id: number;
    product_id: number;
    product_name: string;
    product_sku?: string;
    product_barcode?: string;
    quantity: number;
    unit_price: number;
    discount?: number;
  }) {
    const discount = data.discount || 0;
    const subtotal = (data.quantity * data.unit_price) - discount;

    return new SaleItem(
      0,
      data.sale_id,
      data.product_id,
      data.product_name,
      data.product_sku || null,
      data.product_barcode || null,
      data.quantity,
      data.unit_price,
      discount,
      subtotal,
      new Date(),
    );
  }

  getTotalWithoutDiscount(): number {
    return this.quantity * this.unit_price;
  }

  getDiscountPercentage(): number {
    const total = this.getTotalWithoutDiscount();
    return total > 0 ? (this.discount / total) * 100 : 0;
  }
}