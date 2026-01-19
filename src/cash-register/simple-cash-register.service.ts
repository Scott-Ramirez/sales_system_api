import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CashRegister, CashMovement, MovementType } from './entities/cash-register.entity';

// Simplified types to avoid domain conflicts
export interface SimpleFilters {
  startDate?: Date;
  endDate?: Date;
  userId?: number;
  status?: string;
}

export interface SimplePagination {
  page?: number;
  limit?: number;
}

@Injectable()
export class SimpleCashRegisterService {
  constructor(
    @InjectRepository(CashRegister)
    private readonly cashRegisterRepository: Repository<CashRegister>,
    @InjectRepository(CashMovement)
    private readonly cashMovementRepository: Repository<CashMovement>,
  ) {}

  async getCashMovements(filters?: SimpleFilters, pagination?: SimplePagination) {
    const query = this.cashMovementRepository.createQueryBuilder('movement');
    
    if (filters?.userId) {
      query.andWhere('movement.userId = :userId', { userId: filters.userId });
    }
    
    if (filters?.startDate) {
      query.andWhere('movement.createdAt >= :startDate', { startDate: filters.startDate });
    }
    
    if (filters?.endDate) {
      query.andWhere('movement.createdAt <= :endDate', { endDate: filters.endDate });
    }

    const page = pagination?.page || 1;
    const limit = pagination?.limit || 10;
    
    query.skip((page - 1) * limit).take(limit);
    
    const [movements, total] = await query.getManyAndCount();
    return { movements, total };
  }

  async getCashRegisters(filters?: SimpleFilters, pagination?: SimplePagination) {
    const query = this.cashRegisterRepository.createQueryBuilder('cashRegister');
    
    if (filters?.userId) {
      query.andWhere('cashRegister.userId = :userId', { userId: filters.userId });
    }
    
    if (filters?.status) {
      query.andWhere('cashRegister.status = :status', { status: filters.status });
    }

    const page = pagination?.page || 1;
    const limit = pagination?.limit || 10;
    
    query.skip((page - 1) * limit).take(limit);
    
    const [cashRegisters, total] = await query.getManyAndCount();
    return { cashRegisters, total };
  }

  async getCashRegisterById(id: number): Promise<CashRegister | null> {
    return this.cashRegisterRepository.findOne({ where: { id } });
  }
}