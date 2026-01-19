export enum CashRegisterStatus {
  CLOSED = 'closed',
  OPEN = 'open',
  SUSPENDED = 'suspended',
}

export enum MovementType {
  OPENING = 'opening',
  SALE = 'sale',
  EXPENSE = 'expense',
  INCOME = 'income',
  WITHDRAWAL = 'withdrawal',
  DEPOSIT = 'deposit',
  CLOSING = 'closing',
}

export class CashRegister {
  constructor(
    private readonly props: {
      id?: number;
      name: string;
      location: string;
      userId: number;
      status: CashRegisterStatus;
      openingAmount: number;
      currentAmount: number;
      expectedAmount: number;
      totalSales: number;
      totalExpenses: number;
      totalWithdrawals: number;
      totalDeposits: number;
      openedAt: Date;
      closedAt?: Date;
      notes?: string;
      createdAt: Date;
      updatedAt: Date;
      // Relations
      user?: any;
      movements: CashMovement[];
    },
  ) {}

  get id(): number | undefined {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get location(): string {
    return this.props.location;
  }

  get userId(): number {
    return this.props.userId;
  }

  get status(): CashRegisterStatus {
    return this.props.status;
  }

  get openingAmount(): number {
    return this.props.openingAmount;
  }

  get currentAmount(): number {
    return this.props.currentAmount;
  }

  get expectedAmount(): number {
    return this.props.expectedAmount;
  }

  get totalSales(): number {
    return this.props.totalSales;
  }

  get totalExpenses(): number {
    return this.props.totalExpenses;
  }

  get totalWithdrawals(): number {
    return this.props.totalWithdrawals;
  }

  get totalDeposits(): number {
    return this.props.totalDeposits;
  }

  get openedAt(): Date {
    return this.props.openedAt;
  }

  get closedAt(): Date | undefined {
    return this.props.closedAt;
  }

  get notes(): string | undefined {
    return this.props.notes;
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

  get movements(): CashMovement[] {
    return this.props.movements;
  }

  // Business Logic Methods
  public open(openingAmount: number): boolean {
    if (this.props.status !== CashRegisterStatus.CLOSED) {
      return false;
    }

    this.props.status = CashRegisterStatus.OPEN;
    this.props.openingAmount = openingAmount;
    this.props.currentAmount = openingAmount;
    this.props.expectedAmount = openingAmount;
    this.props.openedAt = new Date();
    this.props.updatedAt = new Date();
    this.resetCounters();
    
    return true;
  }

  public close(closingAmount: number, notes?: string): boolean {
    if (this.props.status !== CashRegisterStatus.OPEN) {
      return false;
    }

    this.props.status = CashRegisterStatus.CLOSED;
    this.props.currentAmount = closingAmount;
    this.props.closedAt = new Date();
    this.props.notes = notes;
    this.props.updatedAt = new Date();
    
    return true;
  }

  public suspend(): boolean {
    if (this.props.status !== CashRegisterStatus.OPEN) {
      return false;
    }

    this.props.status = CashRegisterStatus.SUSPENDED;
    this.props.updatedAt = new Date();
    
    return true;
  }

  public resume(): boolean {
    if (this.props.status !== CashRegisterStatus.SUSPENDED) {
      return false;
    }

    this.props.status = CashRegisterStatus.OPEN;
    this.props.updatedAt = new Date();
    
    return true;
  }

  public addMovement(movement: CashMovement): void {
    this.props.movements.push(movement);
    this.updateAmounts(movement);
  }

  public recordSale(amount: number): void {
    this.props.totalSales += amount;
    this.props.expectedAmount += amount;
    this.props.updatedAt = new Date();
  }

  public recordExpense(amount: number): void {
    this.props.totalExpenses += amount;
    this.props.expectedAmount -= amount;
    this.props.updatedAt = new Date();
  }

  public recordWithdrawal(amount: number): void {
    this.props.totalWithdrawals += amount;
    this.props.expectedAmount -= amount;
    this.props.updatedAt = new Date();
  }

  public recordDeposit(amount: number): void {
    this.props.totalDeposits += amount;
    this.props.expectedAmount += amount;
    this.props.updatedAt = new Date();
  }

  public calculateDifference(): number {
    return this.props.currentAmount - this.props.expectedAmount;
  }

  public isOpen(): boolean {
    return this.props.status === CashRegisterStatus.OPEN;
  }

  public isClosed(): boolean {
    return this.props.status === CashRegisterStatus.CLOSED;
  }

  public isSuspended(): boolean {
    return this.props.status === CashRegisterStatus.SUSPENDED;
  }

  public getSessionDuration(): number {
    if (!this.props.closedAt) {
      return Date.now() - this.props.openedAt.getTime();
    }
    return this.props.closedAt.getTime() - this.props.openedAt.getTime();
  }

  private updateAmounts(movement: CashMovement): void {
    switch (movement.type) {
      case MovementType.SALE:
      case MovementType.INCOME:
      case MovementType.DEPOSIT:
        this.props.expectedAmount += movement.amount;
        break;
      case MovementType.EXPENSE:
      case MovementType.WITHDRAWAL:
        this.props.expectedAmount -= movement.amount;
        break;
    }
  }

  private resetCounters(): void {
    this.props.totalSales = 0;
    this.props.totalExpenses = 0;
    this.props.totalWithdrawals = 0;
    this.props.totalDeposits = 0;
  }

  public static create(
    name: string,
    location: string,
    userId: number,
    openingAmount: number = 0,
  ): CashRegister {
    const now = new Date();
    return new CashRegister({
      name,
      location,
      userId,
      status: CashRegisterStatus.CLOSED,
      openingAmount: 0,
      currentAmount: 0,
      expectedAmount: 0,
      totalSales: 0,
      totalExpenses: 0,
      totalWithdrawals: 0,
      totalDeposits: 0,
      openedAt: now,
      createdAt: now,
      updatedAt: now,
      movements: [],
    });
  }
}

export class CashMovement {
  constructor(
    private readonly props: {
      id?: number;
      cashRegisterId: number;
      type: MovementType;
      amount: number;
      description: string;
      reference?: string;
      userId: number;
      createdAt: Date;
      // Relations
      cashRegister?: CashRegister;
      user?: any;
    },
  ) {}

  get id(): number | undefined {
    return this.props.id;
  }

  get cashRegisterId(): number {
    return this.props.cashRegisterId;
  }

  get type(): MovementType {
    return this.props.type;
  }

  get amount(): number {
    return this.props.amount;
  }

  get description(): string {
    return this.props.description;
  }

  get reference(): string | undefined {
    return this.props.reference;
  }

  get userId(): number {
    return this.props.userId;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get cashRegister(): CashRegister | undefined {
    return this.props.cashRegister;
  }

  get user(): any | undefined {
    return this.props.user;
  }

  public static create(
    cashRegisterId: number,
    type: MovementType,
    amount: number,
    description: string,
    userId: number,
    reference?: string,
  ): CashMovement {
    return new CashMovement({
      cashRegisterId,
      type,
      amount,
      description,
      reference,
      userId,
      createdAt: new Date(),
    });
  }
}