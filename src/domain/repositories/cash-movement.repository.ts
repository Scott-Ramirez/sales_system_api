import { CashMovement, MovementType } from '../entities/cash-register';

export interface CashMovementFilters {
  cashRegisterId?: number;
  type?: MovementType;
  userId?: number;
  startDate?: Date;
  endDate?: Date;
  minAmount?: number;
  maxAmount?: number;
}

export interface CashMovementPagination {
  page: number;
  limit: number;
}

export interface CashMovementRepository {
  create(movement: CashMovement): Promise<CashMovement>;
  findById(id: number): Promise<CashMovement | null>;
  findAll(filters?: CashMovementFilters, pagination?: CashMovementPagination): Promise<{ movements: CashMovement[]; total: number }>;
  findByCashRegister(cashRegisterId: number): Promise<CashMovement[]>;
  findByUser(userId: number): Promise<CashMovement[]>;
  delete(id: number): Promise<boolean>;
  
  // Business specific methods
  findMovementsByType(type: MovementType, startDate?: Date, endDate?: Date): Promise<CashMovement[]>;
  getTotalByType(type: MovementType, cashRegisterId?: number, startDate?: Date, endDate?: Date): Promise<number>;
  getMovementsSummary(cashRegisterId: number): Promise<{ [key in MovementType]?: number }>;
}