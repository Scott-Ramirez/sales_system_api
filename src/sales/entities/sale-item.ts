// No need to import Product here since we only use it for type relationships
// import { Product } from './product';

export class SaleItem {
  constructor(
    private readonly props: {
      id?: number;
      saleId: number;
      productId: number;
      productName: string;
      productSku: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
      createdAt: Date;
      updatedAt: Date;
      // Relations (only for typing, actual relations handled by infrastructure)
      product?: any; // Product type reference
    },
  ) {}

  get id(): number | undefined {
    return this.props.id;
  }

  get saleId(): number {
    return this.props.saleId;
  }

  get productId(): number {
    return this.props.productId;
  }

  get productName(): string {
    return this.props.productName;
  }

  get productSku(): string {
    return this.props.productSku;
  }

  get quantity(): number {
    return this.props.quantity;
  }

  get unitPrice(): number {
    return this.props.unitPrice;
  }

  get totalPrice(): number {
    return this.props.totalPrice;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  get product(): any | undefined {
    return this.props.product;
  }

  // Business Logic Methods
  public updateQuantity(quantity: number): boolean {
    if (quantity > 0) {
      this.props.quantity = quantity;
      this.props.totalPrice = this.props.unitPrice * quantity;
      this.props.updatedAt = new Date();
      return true;
    }
    return false;
  }

  public updateUnitPrice(unitPrice: number): boolean {
    if (unitPrice >= 0) {
      this.props.unitPrice = unitPrice;
      this.props.totalPrice = unitPrice * this.props.quantity;
      this.props.updatedAt = new Date();
      return true;
    }
    return false;
  }

  public calculateDiscount(discountPercentage: number): number {
    if (discountPercentage >= 0 && discountPercentage <= 100) {
      return (this.props.totalPrice * discountPercentage) / 100;
    }
    return 0;
  }

  public static create(
    saleId: number,
    productId: number,
    productName: string,
    productSku: string,
    quantity: number,
    unitPrice: number,
  ): SaleItem {
    const now = new Date();
    return new SaleItem({
      saleId,
      productId,
      productName,
      productSku,
      quantity,
      unitPrice,
      totalPrice: unitPrice * quantity,
      createdAt: now,
      updatedAt: now,
    });
  }
}