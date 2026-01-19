// Clean cash register interfaces
import { CashRegisterStatus, MovementType } from '../entities/cash-register.entity';

export interface CashRegisterFilters {
  userId?: number;
  status?: CashRegisterStatus;
  startDate?: Date;
  endDate?: Date;
  location?: string;
}

export interface CashMovementFilters {
  cashRegisterId?: number;
  userId?: number;
  type?: MovementType;
  startDate?: Date;
  endDate?: Date;
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
}

export interface CashRegisterSummary {
  openingAmount: number;
  totalSales: number;
  totalExpenses: number;
  totalWithdrawals: number;
  totalDeposits: number;
  expectedAmount: number;
  actualAmount?: number;
  difference?: number;
  movementCount: number;
  auditInfo?: {
    movementsByType: Record<string, { count: number; total: number }>;
    movementsByUser: Record<string, { count: number; total: number }>;
    hourlyActivity: Record<string, number>;
  };
}