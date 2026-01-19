export enum ProductUnit {
  UNIT = 'unit',
  LITER = 'liter',
  KG = 'kg',
  PACK = 'pack',
  BOX = 'box',
  BOTTLE = 'bottle',
}

export class Product {
  constructor(
    public readonly id: number,
    public readonly name: string,
    public readonly description: string | null,
    public readonly barcode: string | null,
    public readonly sku: string | null,
    public readonly category_id: number,
    public readonly cost_price: number,
    public readonly sale_price: number,
    public readonly stock: number,
    public readonly min_stock: number,
    public readonly max_stock: number | null,
    public readonly unit: ProductUnit,
    public readonly brand: string | null,
    public readonly model: string | null,
    public readonly color: string | null,
    public readonly size: string | null,
    public readonly weight: number | null,
    public readonly is_active: boolean,
    public readonly is_featured: boolean,
    public readonly tags: any,
    public readonly created_at: Date,
    public readonly updated_at: Date,
  ) {}

  static create(data: {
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
    unit?: ProductUnit;
    brand?: string;
    model?: string;
    color?: string;
    size?: string;
    weight?: number;
    tags?: any;
  }) {
    return new Product(
      0,
      data.name,
      data.description || null,
      data.barcode || null,
      data.sku || null,
      data.category_id,
      data.cost_price,
      data.sale_price,
      data.stock || 0,
      data.min_stock || 5,
      data.max_stock || null,
      data.unit || ProductUnit.UNIT,
      data.brand || null,
      data.model || null,
      data.color || null,
      data.size || null,
      data.weight || null,
      true,
      false,
      data.tags || null,
      new Date(),
      new Date(),
    );
  }

  isLowStock(): boolean {
    return this.stock <= this.min_stock;
  }

  isOutOfStock(): boolean {
    return this.stock <= 0;
  }

  canSell(quantity: number): boolean {
    return this.stock >= quantity && this.is_active;
  }

  calculateProfit(): number {
    return this.sale_price - this.cost_price;
  }

  calculateProfitMargin(): number {
    if (this.sale_price === 0) return 0;
    return ((this.sale_price - this.cost_price) / this.sale_price) * 100;
  }
}