import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { CashMovement as CashMovementEntity } from '../entities/cash-register.entity';
import { CashMovement, MovementType } from '../../domain/entities/cash-register';
import { CashMovementRepository, CashMovementFilters, CashMovementPagination } from '../../domain/repositories/cash-movement.repository';

@Injectable()
export class TypeOrmCashMovementRepository implements CashMovementRepository {
  constructor(
    @InjectRepository(CashMovementEntity)
    private readonly cashMovementRepository: Repository<CashMovementEntity>,
  ) {}

  async create(movement: CashMovement): Promise<CashMovement> {
    const entity = this.toEntity(movement);
    const savedEntity = await this.cashMovementRepository.save(entity);
    const fullEntity = await this.cashMovementRepository.findOne({
      where: { id: savedEntity.id },
      relations: ['cashRegister', 'user'],
    });
    return this.toDomain(fullEntity!);
  }

  async findById(id: number): Promise<CashMovement | null> {
    const entity = await this.cashMovementRepository.findOne({
      where: { id },
      relations: ['cashRegister', 'user'],
    });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(
    filters?: CashMovementFilters,
    pagination?: CashMovementPagination,
  ): Promise<{ movements: CashMovement[]; total: number }> {
    const query = this.cashMovementRepository.createQueryBuilder('cm')
      .leftJoinAndSelect('cm.cashRegister', 'cr')
      .leftJoinAndSelect('cm.user', 'user');

    if (filters) {
      if (filters.cashRegisterId) {
        query.andWhere('cm.cashRegisterId = :cashRegisterId', { cashRegisterId: filters.cashRegisterId });
      }
      if (filters.type) {
        query.andWhere('cm.type = :type', { type: filters.type });
      }
      if (filters.userId) {
        query.andWhere('cm.userId = :userId', { userId: filters.userId });
      }
      if (filters.startDate && filters.endDate) {
        query.andWhere('cm.createdAt BETWEEN :startDate AND :endDate', {
          startDate: filters.startDate,
          endDate: filters.endDate,
        });
      }
      if (filters.minAmount !== undefined) {
        query.andWhere('cm.amount >= :minAmount', { minAmount: filters.minAmount });
      }
      if (filters.maxAmount !== undefined) {
        query.andWhere('cm.amount <= :maxAmount', { maxAmount: filters.maxAmount });
      }
    }

    if (pagination) {
      const skip = (pagination.page - 1) * pagination.limit;
      query.skip(skip).take(pagination.limit);
    }

    query.orderBy('cm.createdAt', 'DESC');

    const [entities, total] = await query.getManyAndCount();
    const movements = entities.map(entity => this.toDomain(entity));

    return { movements, total };
  }

  async findByCashRegister(cashRegisterId: number): Promise<CashMovement[]> {
    const entities = await this.cashMovementRepository.find({
      where: { cashRegisterId },
      relations: ['cashRegister', 'user'],
      order: { createdAt: 'ASC' },
    });
    return entities.map(entity => this.toDomain(entity));
  }

  async findByUser(userId: number): Promise<CashMovement[]> {
    const entities = await this.cashMovementRepository.find({
      where: { userId },
      relations: ['cashRegister', 'user'],
      order: { createdAt: 'DESC' },
    });
    return entities.map(entity => this.toDomain(entity));
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.cashMovementRepository.delete(id);
    return result.affected! > 0;
  }

  async findMovementsByType(type: MovementType, startDate?: Date, endDate?: Date): Promise<CashMovement[]> {
    const query = this.cashMovementRepository.createQueryBuilder('cm')
      .leftJoinAndSelect('cm.cashRegister', 'cr')
      .leftJoinAndSelect('cm.user', 'user')
      .where('cm.type = :type', { type });

    if (startDate && endDate) {
      query.andWhere('cm.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate });
    }

    query.orderBy('cm.createdAt', 'DESC');

    const entities = await query.getMany();
    return entities.map(entity => this.toDomain(entity));
  }

  async getTotalByType(type: MovementType, cashRegisterId?: number, startDate?: Date, endDate?: Date): Promise<number> {
    const query = this.cashMovementRepository.createQueryBuilder('cm')
      .select('SUM(cm.amount)', 'total')
      .where('cm.type = :type', { type });

    if (cashRegisterId) {
      query.andWhere('cm.cashRegisterId = :cashRegisterId', { cashRegisterId });
    }

    if (startDate && endDate) {
      query.andWhere('cm.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate });
    }

    const result = await query.getRawOne();
    return Number(result?.total || 0);
  }

  async getMovementsSummary(cashRegisterId: number): Promise<{ [key in MovementType]?: number }> {
    const movements = await this.cashMovementRepository.find({
      where: { cashRegisterId },
      select: ['type', 'amount'],
    });

    const summary: { [key in MovementType]?: number } = {};

    movements.forEach(movement => {
      if (!summary[movement.type]) {
        summary[movement.type] = 0;
      }
      summary[movement.type]! += Number(movement.amount);
    });

    return summary;
  }

  private toDomain(entity: CashMovementEntity): CashMovement {
    return new CashMovement({
      id: entity.id,
      cashRegisterId: entity.cashRegisterId,
      type: entity.type,
      amount: Number(entity.amount),
      description: entity.description,
      reference: entity.reference,
      userId: entity.userId,
      createdAt: entity.createdAt,
      cashRegister: entity.cashRegister ? {
        id: entity.cashRegister.id,
        name: entity.cashRegister.name,
        location: entity.cashRegister.location,
        userId: entity.cashRegister.userId,
        status: entity.cashRegister.status,
        openingAmount: Number(entity.cashRegister.openingAmount),
        currentAmount: Number(entity.cashRegister.currentAmount),
        expectedAmount: Number(entity.cashRegister.expectedAmount),
        totalSales: Number(entity.cashRegister.totalSales),
        totalExpenses: Number(entity.cashRegister.totalExpenses),
        totalWithdrawals: Number(entity.cashRegister.totalWithdrawals),
        totalDeposits: Number(entity.cashRegister.totalDeposits),
        openedAt: entity.cashRegister.openedAt,
        closedAt: entity.cashRegister.closedAt,
        notes: entity.cashRegister.notes,
        createdAt: entity.cashRegister.createdAt,
        updatedAt: entity.cashRegister.updatedAt,
        movements: [],
      } as any : undefined,
    });
  }

  private toEntity(domain: CashMovement): CashMovementEntity {
    const entity = new CashMovementEntity();
    if (domain.id) entity.id = domain.id;
    entity.cashRegisterId = domain.cashRegisterId;
    entity.type = domain.type;
    entity.amount = domain.amount;
    entity.description = domain.description;
    entity.reference = domain.reference || undefined;
    entity.userId = domain.userId;
    entity.createdAt = domain.createdAt;
    return entity;
  }
}