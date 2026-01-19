export enum CashRegisterStatus {
  OPEN = 'open',
  CLOSED = 'closed',
}

export class CashRegister {
  constructor(
    public readonly id: number,
    public readonly user_id: number,
    public readonly opening_amount: number,
    public readonly closing_amount: number | null,
    public readonly expected_amount: number | null,
    public readonly difference: number | null,
    public readonly cash_breakdown: any,
    public readonly opened_at: Date,
    public readonly closed_at: Date | null,
    public readonly status: CashRegisterStatus,
    public readonly notes: string | null,
  ) {}

  static create(data: {
    user_id: number;
    opening_amount: number;
    notes?: string;
  }) {
    return new CashRegister(
      0,
      data.user_id,
      data.opening_amount,
      null,
      null,
      null,
      null,
      new Date(),
      null,
      CashRegisterStatus.OPEN,
      data.notes || null,
    );
  }

  isOpen(): boolean {
    return this.status === CashRegisterStatus.OPEN;
  }

  isClosed(): boolean {
    return this.status === CashRegisterStatus.CLOSED;
  }

  getDurationInMinutes(): number {
    const endTime = this.closed_at || new Date();
    return Math.floor((endTime.getTime() - this.opened_at.getTime()) / (1000 * 60));
  }

  getDurationInHours(): number {
    return Math.round((this.getDurationInMinutes() / 60) * 100) / 100;
  }

  hasDifference(): boolean {
    return this.difference !== null && Math.abs(this.difference) > 0.01;
  }

  isBalanced(): boolean {
    return !this.hasDifference();
  }

  getExpectedVsActualDifference(): number {
    if (this.closing_amount === null || this.expected_amount === null) {
      return 0;
    }
    return this.closing_amount - this.expected_amount;
  }
}