import { CashRegister, CashRegisterStatus } from '../entities/cash-register';

export interface CashRegisterFilters {
  status?: CashRegisterStatus;
  userId?: number;
  location?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface CashRegisterPagination {
  page: number;
  limit: number;
}

export interface CashRegisterSummary {
  totalSales: number;
  totalExpenses: number;
  totalWithdrawals: number;
  totalDeposits: number;
  netAmount: number;
  openingAmount: number;
  expectedClosingAmount: number;
  actualClosingAmount?: number;
  difference?: number;
  sessionDuration: number;
}

export interface CashRegisterRepository {
  create(cashRegister: CashRegister): Promise<CashRegister>;
  update(cashRegister: CashRegister): Promise<CashRegister>;
  findById(id: number): Promise<CashRegister | null>;
  findAll(filters?: CashRegisterFilters, pagination?: CashRegisterPagination): Promise<{ cashRegisters: CashRegister[]; total: number }>;
  findByUser(userId: number): Promise<CashRegister[]>;
  findActiveByUser(userId: number): Promise<CashRegister | null>;
  findByLocation(location: string): Promise<CashRegister[]>;
  delete(id: number): Promise<boolean>;
  
  // Business specific methods
  findOpenRegisters(): Promise<CashRegister[]>;
  findRegistersByDateRange(startDate: Date, endDate: Date): Promise<CashRegister[]>;
  getSummary(cashRegisterId: number): Promise<CashRegisterSummary>;
  getDailySummary(date: Date, userId?: number): Promise<CashRegisterSummary[]>;
  getMonthlySummary(year: number, month: number, userId?: number): Promise<CashRegisterSummary[]>;
  
  // Reports
  getCashFlowReport(startDate: Date, endDate: Date): Promise<any>;
  getUserCashRegisterReport(userId: number, startDate?: Date, endDate?: Date): Promise<CashRegister[]>;
}