export enum MovementType {
  IN = 'in',
  OUT = 'out',
  ENTRY = 'entry',           // Entrada de mercancía
  EXIT = 'exit',             // Salida de mercancía
  ADJUSTMENT = 'adjustment', // Ajuste de inventario
  TRANSFER = 'transfer',     // Transferencia entre ubicaciones
  DAMAGE = 'damage',         // Mercancía dañada
  EXPIRED = 'expired',       // Producto vencido
  LOSS = 'loss',             // Pérdida
  RETURN = 'return',         // Devolución
}

export enum MovementReason {
  PURCHASE = 'purchase',           // Compra de mercancía
  SALE = 'sale',                   // Venta
  ADJUSTMENT = 'adjustment',       // Ajuste
  MANUAL_ADJUSTMENT = 'manual_adjustment', // Ajuste manual
  INVENTORY_COUNT = 'inventory_count',     // Conteo de inventario
  DAMAGE_REPORT = 'damage_report',         // Reporte de daños
  EXPIRATION = 'expiration',               // Vencimiento
  EXPIRED = 'expired',                     // Producto vencido  
  CUSTOMER_RETURN = 'customer_return',     // Devolución del cliente
  SUPPLIER_RETURN = 'supplier_return',     // Devolución al proveedor
  TRANSFER_IN = 'transfer_in',             // Transferencia entrada
  TRANSFER_OUT = 'transfer_out',           // Transferencia salida
  TRANSFER = 'transfer',                   // Transferencia
  LOSS = 'loss',                           // Pérdida
  DAMAGE = 'damage',                       // Daño
  RETURN = 'return',                       // Devolución
  INITIAL_STOCK = 'initial_stock',         // Stock inicial
}

export class InventoryMovement {
  constructor(
    private readonly props: {
      id?: number;
      productId: number;
      type: MovementType;
      reason: MovementReason;
      quantity: number;
      previousQuantity: number;
      newQuantity: number;
      unitCost?: number;
      totalCost?: number;
      referenceId?: number;
      referenceType?: string;
      notes?: string;
      location?: string;
      batchNumber?: string;
      expirationDate?: Date;
      userId: number;
      createdAt: Date;
      // Relations
      product?: any;
      user?: any;
    },
  ) {}

  get id(): number | undefined {
    return this.props.id;
  }

  get productId(): number {
    return this.props.productId;
  }

  get type(): MovementType {
    return this.props.type;
  }

  get reason(): MovementReason {
    return this.props.reason;
  }

  get quantity(): number {
    return this.props.quantity;
  }

  get previousQuantity(): number {
    return this.props.previousQuantity;
  }

  get newQuantity(): number {
    return this.props.newQuantity;
  }

  get unitCost(): number | undefined {
    return this.props.unitCost;
  }

  get totalCost(): number | undefined {
    return this.props.totalCost;
  }

  get referenceId(): number | undefined {
    return this.props.referenceId;
  }

  get referenceType(): string | undefined {
    return this.props.referenceType;
  }

  get notes(): string | undefined {
    return this.props.notes;
  }

  get location(): string | undefined {
    return this.props.location;
  }

  get batchNumber(): string | undefined {
    return this.props.batchNumber;
  }

  get expirationDate(): Date | undefined {
    return this.props.expirationDate;
  }

  get userId(): number {
    return this.props.userId;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get product(): any | undefined {
    return this.props.product;
  }

  get user(): any | undefined {
    return this.props.user;
  }

  // Business Logic Methods
  public isEntry(): boolean {
    return this.props.type === MovementType.ENTRY;
  }

  public isExit(): boolean {
    return this.props.type === MovementType.EXIT;
  }

  public isAdjustment(): boolean {
    return this.props.type === MovementType.ADJUSTMENT;
  }

  public isTransfer(): boolean {
    return this.props.type === MovementType.TRANSFER;
  }

  public getQuantityChange(): number {
    return this.props.newQuantity - this.props.previousQuantity;
  }

  public calculateValue(unitPrice: number): number {
    return this.props.quantity * unitPrice;
  }

  public hasReference(): boolean {
    return this.props.referenceId !== undefined && this.props.referenceType !== undefined;
  }

  public getReference(): { id: number; type: string } | null {
    if (this.hasReference()) {
      return {
        id: this.props.referenceId!,
        type: this.props.referenceType!,
      };
    }
    return null;
  }

  public isExpired(): boolean {
    if (!this.props.expirationDate) return false;
    return this.props.expirationDate < new Date();
  }

  public getAgeInDays(): number {
    const now = new Date();
    const movementDate = this.props.createdAt;
    const diffTime = Math.abs(now.getTime() - movementDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Factory methods
  public static createEntry(
    productId: number,
    reason: MovementReason,
    quantity: number,
    previousQuantity: number,
    userId: number,
    options?: {
      unitCost?: number;
      notes?: string;
      location?: string;
      batchNumber?: string;
      expirationDate?: Date;
      referenceId?: number;
      referenceType?: string;
    },
  ): InventoryMovement {
    const newQuantity = previousQuantity + quantity;
    
    return new InventoryMovement({
      productId,
      type: MovementType.ENTRY,
      reason,
      quantity,
      previousQuantity,
      newQuantity,
      unitCost: options?.unitCost,
      totalCost: options?.unitCost ? options.unitCost * quantity : undefined,
      referenceId: options?.referenceId,
      referenceType: options?.referenceType,
      notes: options?.notes,
      location: options?.location,
      batchNumber: options?.batchNumber,
      expirationDate: options?.expirationDate,
      userId,
      createdAt: new Date(),
    });
  }

  public static createExit(
    productId: number,
    reason: MovementReason,
    quantity: number,
    previousQuantity: number,
    userId: number,
    options?: {
      unitCost?: number;
      notes?: string;
      location?: string;
      batchNumber?: string;
      referenceId?: number;
      referenceType?: string;
    },
  ): InventoryMovement {
    const newQuantity = previousQuantity - quantity;
    
    if (newQuantity < 0) {
      throw new Error('La cantidad resultante no puede ser negativa');
    }
    
    return new InventoryMovement({
      productId,
      type: MovementType.EXIT,
      reason,
      quantity,
      previousQuantity,
      newQuantity,
      unitCost: options?.unitCost,
      totalCost: options?.unitCost ? options.unitCost * quantity : undefined,
      referenceId: options?.referenceId,
      referenceType: options?.referenceType,
      notes: options?.notes,
      location: options?.location,
      batchNumber: options?.batchNumber,
      userId,
      createdAt: new Date(),
    });
  }

  public static createAdjustment(
    productId: number,
    reason: MovementReason,
    previousQuantity: number,
    newQuantity: number,
    userId: number,
    options?: {
      notes?: string;
      location?: string;
      batchNumber?: string;
    },
  ): InventoryMovement {
    const quantity = Math.abs(newQuantity - previousQuantity);
    const movementType = newQuantity > previousQuantity ? MovementType.ENTRY : MovementType.EXIT;
    
    return new InventoryMovement({
      productId,
      type: movementType,
      reason,
      quantity,
      previousQuantity,
      newQuantity,
      notes: options?.notes,
      location: options?.location,
      batchNumber: options?.batchNumber,
      userId,
      createdAt: new Date(),
    });
  }

  public static createTransfer(
    productId: number,
    quantity: number,
    previousQuantity: number,
    userId: number,
    fromLocation: string,
    toLocation: string,
    options?: {
      notes?: string;
      batchNumber?: string;
      referenceId?: number;
    },
  ): InventoryMovement {
    return new InventoryMovement({
      productId,
      type: MovementType.TRANSFER,
      reason: MovementReason.TRANSFER_OUT,
      quantity,
      previousQuantity,
      newQuantity: previousQuantity - quantity,
      referenceId: options?.referenceId,
      referenceType: 'transfer',
      notes: `Transferencia de ${fromLocation} a ${toLocation}. ${options?.notes || ''}`,
      location: fromLocation,
      batchNumber: options?.batchNumber,
      userId,
      createdAt: new Date(),
    });
  }
}