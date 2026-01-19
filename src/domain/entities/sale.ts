// No need to import Product and User here since we only use them for type relationships
// import { Product } from './product';
// import { User } from './user';
import { SaleItem } from './sale-item';

export enum SaleStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  TRANSFER = 'transfer',
  YAPE = 'yape',
  PLIN = 'plin',
  MIXED = 'mixed',
}

export class Sale {
  constructor(
    private readonly props: {
      id?: number;
      saleNumber: string;
      customerId?: number;
      customerName?: string;
      customerEmail?: string;
      userId: number;
      status: SaleStatus;
      subtotal: number;
      discountAmount: number;
      discountPercentage: number;
      taxAmount: number;
      totalAmount: number;
      paymentMethod: PaymentMethod;
      amountPaid: number;
      changeAmount: number;
      notes?: string;
      saleDate: Date;
      createdAt: Date;
      updatedAt: Date;
      // Relations (only for typing, actual relations handled by infrastructure)
      user?: any; // User type reference
      saleItems: SaleItem[];
    },
  ) {}

  get id(): number | undefined {
    return this.props.id;
  }

  get saleNumber(): string {
    return this.props.saleNumber;
  }

  get customerId(): number | undefined {
    return this.props.customerId;
  }

  get customerName(): string | undefined {
    return this.props.customerName;
  }

  get customerEmail(): string | undefined {
    return this.props.customerEmail;
  }

  get userId(): number {
    return this.props.userId;
  }

  get status(): SaleStatus {
    return this.props.status;
  }

  get subtotal(): number {
    return this.props.subtotal;
  }

  get discountAmount(): number {
    return this.props.discountAmount;
  }

  get discountPercentage(): number {
    return this.props.discountPercentage;
  }

  get taxAmount(): number {
    return this.props.taxAmount;
  }

  get totalAmount(): number {
    return this.props.totalAmount;
  }

  get paymentMethod(): PaymentMethod {
    return this.props.paymentMethod;
  }

  get amountPaid(): number {
    return this.props.amountPaid;
  }

  get changeAmount(): number {
    return this.props.changeAmount;
  }

  get notes(): string | undefined {
    return this.props.notes;
  }

  get saleDate(): Date {
    return this.props.saleDate;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  get user(): any | undefined {
    return this.props.user;
  }

  get saleItems(): SaleItem[] {
    return this.props.saleItems;
  }

  // Business Logic Methods
  public addItem(item: SaleItem): void {
    this.props.saleItems.push(item);
    this.recalculateTotals();
  }

  public removeItem(productId: number): boolean {
    const index = this.props.saleItems.findIndex(item => item.productId === productId);
    if (index !== -1) {
      this.props.saleItems.splice(index, 1);
      this.recalculateTotals();
      return true;
    }
    return false;
  }

  public updateItemQuantity(productId: number, quantity: number): boolean {
    const item = this.props.saleItems.find(item => item.productId === productId);
    if (item && quantity > 0) {
      item.updateQuantity(quantity);
      this.recalculateTotals();
      return true;
    }
    return false;
  }

  public applyDiscount(amount?: number, percentage?: number): void {
    if (percentage && percentage > 0 && percentage <= 100) {
      this.props.discountPercentage = percentage;
      this.props.discountAmount = (this.props.subtotal * percentage) / 100;
    } else if (amount && amount >= 0 && amount <= this.props.subtotal) {
      this.props.discountAmount = amount;
      this.props.discountPercentage = (amount / this.props.subtotal) * 100;
    }
    this.recalculateTotals();
  }

  public removeDiscount(): void {
    this.props.discountAmount = 0;
    this.props.discountPercentage = 0;
    this.recalculateTotals();
  }

  public processPayment(paymentMethod: PaymentMethod, amountPaid: number): boolean {
    if (amountPaid >= this.props.totalAmount) {
      this.props.paymentMethod = paymentMethod;
      this.props.amountPaid = amountPaid;
      this.props.changeAmount = amountPaid - this.props.totalAmount;
      this.props.status = SaleStatus.COMPLETED;
      return true;
    }
    return false;
  }

  public cancel(): boolean {
    if (this.props.status === SaleStatus.PENDING || this.props.status === SaleStatus.COMPLETED) {
      this.props.status = SaleStatus.CANCELLED;
      return true;
    }
    return false;
  }

  public refund(): boolean {
    if (this.props.status === SaleStatus.COMPLETED) {
      this.props.status = SaleStatus.REFUNDED;
      return true;
    }
    return false;
  }

  public canBeCancelled(): boolean {
    return this.props.status === SaleStatus.PENDING || this.props.status === SaleStatus.COMPLETED;
  }

  public canBeRefunded(): boolean {
    return this.props.status === SaleStatus.COMPLETED;
  }

  public isCompleted(): boolean {
    return this.props.status === SaleStatus.COMPLETED;
  }

  public isEmpty(): boolean {
    return this.props.saleItems.length === 0;
  }

  private recalculateTotals(): void {
    // Calculate subtotal from items
    this.props.subtotal = this.props.saleItems.reduce((sum, item) => sum + item.totalPrice, 0);
    
    // Recalculate discount amount if percentage is set
    if (this.props.discountPercentage > 0) {
      this.props.discountAmount = (this.props.subtotal * this.props.discountPercentage) / 100;
    }
    
    // Calculate tax (assuming 16% IVA in Mexico)
    const taxableAmount = this.props.subtotal - this.props.discountAmount;
    this.props.taxAmount = taxableAmount * 0.16;
    
    // Calculate total
    this.props.totalAmount = this.props.subtotal - this.props.discountAmount + this.props.taxAmount;
    
    // Update timestamp
    this.props.updatedAt = new Date();
  }

  public static generateSaleNumber(): string {
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const timestamp = now.getTime().toString().slice(-6);
    return `V${year}${month}${day}-${timestamp}`;
  }

  public static create(
    userId: number,
    customerId?: number,
    customerName?: string,
    customerEmail?: string,
    notes?: string,
  ): Sale {
    const now = new Date();
    return new Sale({
      saleNumber: Sale.generateSaleNumber(),
      customerId,
      customerName,
      customerEmail,
      userId,
      status: SaleStatus.PENDING,
      subtotal: 0,
      discountAmount: 0,
      discountPercentage: 0,
      taxAmount: 0,
      totalAmount: 0,
      paymentMethod: PaymentMethod.CASH,
      amountPaid: 0,
      changeAmount: 0,
      notes,
      saleDate: now,
      createdAt: now,
      updatedAt: now,
      saleItems: [],
    });
  }
}