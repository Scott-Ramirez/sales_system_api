import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CashRegister, CashMovement, CashRegisterStatus, MovementType } from '../entities/cash-register.entity';

export interface OpenCashRegisterRequest {
  name: string;
  location: string;
  userId: number;
  openingAmount: number;
  notes?: string;
}

export interface CloseCashRegisterRequest {
  cashRegisterId: number;
  closingAmount: number;
  notes?: string;
}

export interface CashMovementRequest {
  cashRegisterId: number;
  type: MovementType;
  amount: number;
  description: string;
  reference?: string;
  userId: number;
}

@Injectable()
export class CashRegisterService {
  constructor(
    @InjectRepository(CashRegister)
    private readonly cashRegisterRepository: Repository<CashRegister>,
    @InjectRepository(CashMovement)
    private readonly cashMovementRepository: Repository<CashMovement>,
  ) {}

  async openCashRegister(request: OpenCashRegisterRequest): Promise<CashRegister> {
    const cashRegister = this.cashRegisterRepository.create({
      name: request.name,
      location: request.location,
      userId: request.userId,
      status: CashRegisterStatus.OPEN,
      openingAmount: request.openingAmount,
      currentAmount: request.openingAmount,
      expectedAmount: request.openingAmount,
      totalSales: 0,
      totalExpenses: 0,
      totalWithdrawals: 0,
      totalDeposits: 0,
      openedAt: new Date(),
      notes: request.notes || '',
    });

    const savedCashRegister = await this.cashRegisterRepository.save(cashRegister);

    // Create opening movement
    const openingMovement = this.cashMovementRepository.create({
      cashRegisterId: savedCashRegister.id,
      type: MovementType.OPENING,
      amount: request.openingAmount,
      description: 'Cash register opening',
      reference: `OPENING-${savedCashRegister.id}`,
      userId: request.userId,
    });

    await this.cashMovementRepository.save(openingMovement);

    return savedCashRegister;
  }

  async closeCashRegister(request: CloseCashRegisterRequest): Promise<CashRegister> {
    const cashRegister = await this.cashRegisterRepository.findOne({
      where: { id: request.cashRegisterId }
    });

    if (!cashRegister) {
      throw new Error('Cash register not found');
    }

    if (cashRegister.status !== CashRegisterStatus.OPEN) {
      throw new Error('Cash register is not open');
    }

    cashRegister.status = CashRegisterStatus.CLOSED;
    cashRegister.currentAmount = request.closingAmount;
    cashRegister.closedAt = new Date();
    
    if (request.notes) {
      cashRegister.notes = request.notes;
    }

    return await this.cashRegisterRepository.save(cashRegister);
  }

  async recordMovement(request: CashMovementRequest): Promise<CashMovement> {
    const cashRegister = await this.cashRegisterRepository.findOne({
      where: { id: request.cashRegisterId }
    });

    if (!cashRegister) {
      throw new Error('Cash register not found');
    }

    if (cashRegister.status !== CashRegisterStatus.OPEN) {
      throw new Error('Cash register is not open');
    }

    const movement = this.cashMovementRepository.create({
      cashRegisterId: request.cashRegisterId,
      type: request.type,
      amount: request.amount,
      description: request.description,
      reference: request.reference,
      userId: request.userId,
    });

    const savedMovement = await this.cashMovementRepository.save(movement);

    // Update cash register balance and totals
    if (request.type === MovementType.SALE) {
      cashRegister.currentAmount += request.amount;
      cashRegister.totalSales += request.amount;
    } else if (request.type === MovementType.INCOME || request.type === MovementType.DEPOSIT) {
      cashRegister.currentAmount += request.amount;
      if (request.type === MovementType.DEPOSIT) {
        cashRegister.totalDeposits += request.amount;
      }
    } else if (request.type === MovementType.EXPENSE) {
      cashRegister.currentAmount -= request.amount;
      cashRegister.totalExpenses += request.amount;
    } else if (request.type === MovementType.WITHDRAWAL) {
      cashRegister.currentAmount -= request.amount;
      cashRegister.totalWithdrawals += request.amount;
    }

    // Update expected amount
    cashRegister.expectedAmount = cashRegister.openingAmount + cashRegister.totalSales + cashRegister.totalDeposits - cashRegister.totalExpenses - cashRegister.totalWithdrawals;

    await this.cashRegisterRepository.save(cashRegister);

    return savedMovement;
  }

  async getAllCashRegisters(): Promise<CashRegister[]> {
    return this.cashRegisterRepository.find({
      order: { createdAt: 'DESC' }
    });
  }

  async getCashRegisters(filters?: any, pagination?: any): Promise<CashRegister[]> {
    const queryBuilder = this.cashRegisterRepository.createQueryBuilder('cashRegister');

    if (filters?.userId) {
      queryBuilder.andWhere('cashRegister.userId = :userId', { userId: filters.userId });
    }
    if (filters?.status) {
      queryBuilder.andWhere('cashRegister.status = :status', { status: filters.status });
    }

    if (pagination?.page && pagination?.limit) {
      const offset = (pagination.page - 1) * pagination.limit;
      queryBuilder.skip(offset).take(pagination.limit);
    }

    queryBuilder.orderBy('cashRegister.createdAt', 'DESC');

    return await queryBuilder.getMany();
  }

  async getCashRegisterById(id: number): Promise<CashRegister> {
    const cashRegister = await this.cashRegisterRepository.findOne({
      where: { id },
      relations: ['movements']
    });

    if (!cashRegister) {
      throw new Error('Cash register not found');
    }

    return cashRegister;
  }

  async getCashMovements(cashRegisterId: number): Promise<CashMovement[]> {
    return this.cashMovementRepository.find({
      where: { cashRegisterId: cashRegisterId },
      order: { createdAt: 'DESC' }
    });
  }

  async getCashRegisterAudit(id: number): Promise<any> {
    const cashRegister = await this.getCashRegisterById(id);
    const movements = await this.getCashMovements(id);
    
    return {
      totalSales: cashRegister.totalSales,
      totalExpenses: cashRegister.totalExpenses,
      totalMovements: movements.length,
      currentBalance: cashRegister.currentAmount,
      expectedBalance: cashRegister.expectedAmount,
      difference: cashRegister.currentAmount - cashRegister.expectedAmount,
    };
  }

  async suspendCashRegister(cashRegisterId: number, userId: number): Promise<CashRegister> {
    const cashRegister = await this.cashRegisterRepository.findOne({
      where: { id: cashRegisterId }
    });

    if (!cashRegister) {
      throw new Error('Cash register not found');
    }

    if (cashRegister.userId !== userId) {
      throw new Error('Not authorized to suspend this cash register');
    }

    cashRegister.status = CashRegisterStatus.SUSPENDED;
    return this.cashRegisterRepository.save(cashRegister);
  }

  async resumeCashRegister(cashRegisterId: number, userId: number): Promise<CashRegister> {
    const cashRegister = await this.cashRegisterRepository.findOne({
      where: { id: cashRegisterId }
    });

    if (!cashRegister) {
      throw new Error('Cash register not found');
    }

    if (cashRegister.userId !== userId) {
      throw new Error('Not authorized to resume this cash register');
    }

    cashRegister.status = CashRegisterStatus.OPEN;
    return this.cashRegisterRepository.save(cashRegister);
  }

  async recordCashMovement(data: CashMovementRequest): Promise<CashMovement> {
    return this.recordMovement(data);
  }
}