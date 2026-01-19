export enum MovementType {
  ENTRY = 'entry',
  EXIT = 'exit',
  ADJUSTMENT = 'adjustment',
  RETURN = 'return',
  DAMAGED = 'damaged',
}

export enum ReferenceType {
  SALE = 'sale',
  PURCHASE = 'purchase',
  ADJUSTMENT = 'adjustment',
  TRANSFER = 'transfer',
}

export class InventoryMovement {
  constructor(
    public readonly id: number,
    public readonly product_id: number,
    public readonly movement_type: MovementType,
    public readonly quantity: number,
    public readonly previous_stock: number,
    public readonly new_stock: number,
    public readonly reason: string | null,
    public readonly notes: string | null,
    public readonly reference_type: ReferenceType,
    public readonly reference_id: number | null,
    public readonly user_id: number,
    public readonly created_at: Date,
  ) {}

  static create(data: {
    product_id: number;
    movement_type: MovementType;
    quantity: number;
    previous_stock: number;
    new_stock: number;
    user_id: number;
    reason?: string;
    notes?: string;
    reference_type?: ReferenceType;
    reference_id?: number;
  }) {
    return new InventoryMovement(
      0,
      data.product_id,
      data.movement_type,
      data.quantity,
      data.previous_stock,
      data.new_stock,
      data.reason || null,
      data.notes || null,
      data.reference_type || ReferenceType.ADJUSTMENT,
      data.reference_id || null,
      data.user_id,
      new Date(),
    );
  }

  isEntry(): boolean {
    return this.movement_type === MovementType.ENTRY;
  }

  isExit(): boolean {
    return this.movement_type === MovementType.EXIT;
  }

  isAdjustment(): boolean {
    return this.movement_type === MovementType.ADJUSTMENT;
  }

  isReturn(): boolean {
    return this.movement_type === MovementType.RETURN;
  }

  isDamaged(): boolean {
    return this.movement_type === MovementType.DAMAGED;
  }

  getStockDifference(): number {
    return this.new_stock - this.previous_stock;
  }

  isStockIncrease(): boolean {
    return this.getStockDifference() > 0;
  }

  isStockDecrease(): boolean {
    return this.getStockDifference() < 0;
  }

  hasReference(): boolean {
    return this.reference_id !== null;
  }
}