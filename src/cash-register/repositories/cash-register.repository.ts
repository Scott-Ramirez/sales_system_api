import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { CashRegister as CashRegisterEntity, CashMovement as CashMovementEntity } from '../entities/cash-register.entity';
import { CashRegister, CashRegisterStatus, CashMovement } from '../../domain/entities/cash-register';
import { CashRegisterRepository, CashRegisterFilters, CashRegisterPagination, CashRegisterSummary } from '../../domain/repositories/cash-register.repository';

@Injectable()
export class TypeOrmCashRegisterRepository implements CashRegisterRepository {
  constructor(
    @InjectRepository(CashRegisterEntity)
    private readonly cashRegisterRepository: Repository<CashRegisterEntity>,
    @InjectRepository(CashMovementEntity)
    private readonly cashMovementRepository: Repository<CashMovementEntity>,
  ) {}

  async create(cashRegister: CashRegister): Promise<CashRegister> {
    const entity = this.toEntity(cashRegister);
    const savedEntity = await this.cashRegisterRepository.save(entity);
    return this.toDomain(savedEntity);
  }

  async update(cashRegister: CashRegister): Promise<CashRegister> {
    const entity = this.toEntity(cashRegister);
    await this.cashRegisterRepository.save(entity);
    const updatedEntity = await this.cashRegisterRepository.findOne({
      where: { id: cashRegister.id },
      relations: ['user', 'movements'],
    });
    return this.toDomain(updatedEntity!);
  }

  async findById(id: number): Promise<CashRegister | null> {
    const entity = await this.cashRegisterRepository.findOne({
      where: { id },
      relations: ['user', 'movements', 'movements.user'],
    });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(
    filters?: CashRegisterFilters,
    pagination?: CashRegisterPagination,
  ): Promise<{ cashRegisters: CashRegister[]; total: number }> {
    const query = this.cashRegisterRepository.createQueryBuilder('cr')
      .leftJoinAndSelect('cr.user', 'user')
      .leftJoinAndSelect('cr.movements', 'movements')
      .leftJoinAndSelect('movements.user', 'movementUser');

    if (filters) {
      if (filters.status) {
        query.andWhere('cr.status = :status', { status: filters.status });
      }
      if (filters.userId) {
        query.andWhere('cr.userId = :userId', { userId: filters.userId });
      }
      if (filters.location) {
        query.andWhere('cr.location LIKE :location', { location: `%${filters.location}%` });
      }
      if (filters.startDate && filters.endDate) {
        query.andWhere('cr.openedAt BETWEEN :startDate AND :endDate', {
          startDate: filters.startDate,
          endDate: filters.endDate,
        });
      }
    }

    if (pagination) {
      const skip = (pagination.page - 1) * pagination.limit;
      query.skip(skip).take(pagination.limit);
    }

    query.orderBy('cr.createdAt', 'DESC');

    const [entities, total] = await query.getManyAndCount();
    const cashRegisters = entities.map(entity => this.toDomain(entity));

    return { cashRegisters, total };
  }

  async findByUser(userId: number): Promise<CashRegister[]> {
    const entities = await this.cashRegisterRepository.find({
      where: { userId },
      relations: ['user', 'movements'],
      order: { createdAt: 'DESC' },
    });
    return entities.map(entity => this.toDomain(entity));
  }

  async findActiveByUser(userId: number): Promise<CashRegister | null> {
    const entity = await this.cashRegisterRepository.findOne({
      where: {
        userId,
        status: CashRegisterStatus.OPEN,
      },
      relations: ['user', 'movements'],
    });
    return entity ? this.toDomain(entity) : null;
  }

  async findByLocation(location: string): Promise<CashRegister[]> {
    const entities = await this.cashRegisterRepository.find({
      where: { location },
      relations: ['user', 'movements'],
      order: { createdAt: 'DESC' },
    });
    return entities.map(entity => this.toDomain(entity));
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.cashRegisterRepository.delete(id);
    return result.affected! > 0;
  }

  async findOpenRegisters(): Promise<CashRegister[]> {
    const entities = await this.cashRegisterRepository.find({
      where: { status: CashRegisterStatus.OPEN },
      relations: ['user', 'movements'],
      order: { openedAt: 'DESC' },
    });
    return entities.map(entity => this.toDomain(entity));
  }

  async findRegistersByDateRange(startDate: Date, endDate: Date): Promise<CashRegister[]> {
    const entities = await this.cashRegisterRepository.find({
      where: {
        openedAt: Between(startDate, endDate),
      },
      relations: ['user', 'movements'],
      order: { openedAt: 'DESC' },
    });
    return entities.map(entity => this.toDomain(entity));
  }

  async getSummary(cashRegisterId: number): Promise<CashRegisterSummary> {
    const entity = await this.cashRegisterRepository.findOne({
      where: { id: cashRegisterId },
      relations: ['movements'],
    });

    if (!entity) {
      throw new Error('Cash register not found');
    }

    const netAmount = entity.totalSales + entity.totalDeposits - entity.totalExpenses - entity.totalWithdrawals;
    const sessionDuration = entity.closedAt 
      ? entity.closedAt.getTime() - entity.openedAt.getTime()
      : Date.now() - entity.openedAt.getTime();

    return {
      totalSales: entity.totalSales,
      totalExpenses: entity.totalExpenses,
      totalWithdrawals: entity.totalWithdrawals,
      totalDeposits: entity.totalDeposits,
      netAmount,
      openingAmount: entity.openingAmount,
      expectedClosingAmount: entity.expectedAmount,
      actualClosingAmount: entity.closedAt ? entity.currentAmount : undefined,
      difference: entity.closedAt ? entity.currentAmount - entity.expectedAmount : undefined,
      sessionDuration,
    };
  }

  async getDailySummary(date: Date, userId?: number): Promise<CashRegisterSummary[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const query = this.cashRegisterRepository.createQueryBuilder('cr')
      .where('cr.openedAt BETWEEN :startOfDay AND :endOfDay', { startOfDay, endOfDay });

    if (userId) {
      query.andWhere('cr.userId = :userId', { userId });
    }

    const entities = await query.getMany();
    
    const summaries: CashRegisterSummary[] = [];
    for (const entity of entities) {
      const summary = await this.getSummary(entity.id);
      summaries.push(summary);
    }

    return summaries;
  }

  async getMonthlySummary(year: number, month: number, userId?: number): Promise<CashRegisterSummary[]> {
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    const query = this.cashRegisterRepository.createQueryBuilder('cr')
      .where('cr.openedAt BETWEEN :startOfMonth AND :endOfMonth', { startOfMonth, endOfMonth });

    if (userId) {
      query.andWhere('cr.userId = :userId', { userId });
    }

    const entities = await query.getMany();
    
    const summaries: CashRegisterSummary[] = [];
    for (const entity of entities) {
      const summary = await this.getSummary(entity.id);
      summaries.push(summary);
    }

    return summaries;
  }

  async getCashFlowReport(startDate: Date, endDate: Date): Promise<any> {
    const query = this.cashMovementRepository.createQueryBuilder('cm')
      .leftJoinAndSelect('cm.cashRegister', 'cr')
      .leftJoinAndSelect('cm.user', 'user')
      .where('cm.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .orderBy('cm.createdAt', 'DESC');

    const movements = await query.getMany();

    const report = {
      period: { startDate, endDate },
      totalIncome: 0,
      totalExpenses: 0,
      netFlow: 0,
      movementsByType: {},
      movementsByUser: {},
      dailyBreakdown: {},
    };

    movements.forEach(movement => {
      const amount = Number(movement.amount);
      const day = movement.createdAt.toISOString().split('T')[0];

      // Totals by type
      if (movement.type === 'sale' || movement.type === 'income' || movement.type === 'deposit') {
        report.totalIncome += amount;
      } else if (movement.type === 'expense' || movement.type === 'withdrawal') {
        report.totalExpenses += amount;
      }

      // Group by movement type
      if (!report.movementsByType[movement.type]) {
        report.movementsByType[movement.type] = { count: 0, total: 0 };
      }
      report.movementsByType[movement.type].count++;
      report.movementsByType[movement.type].total += amount;

      // Group by user
      const userName = `User ${movement.userId}`;
      if (!report.movementsByUser[userName]) {
        report.movementsByUser[userName] = { count: 0, total: 0 };
      }
      report.movementsByUser[userName].count++;
      report.movementsByUser[userName].total += amount;

      // Daily breakdown
      if (!report.dailyBreakdown[day]) {
        report.dailyBreakdown[day] = { income: 0, expenses: 0, net: 0 };
      }
      if (movement.type === 'sale' || movement.type === 'income' || movement.type === 'deposit') {
        report.dailyBreakdown[day].income += amount;
      } else if (movement.type === 'expense' || movement.type === 'withdrawal') {
        report.dailyBreakdown[day].expenses += amount;
      }
      report.dailyBreakdown[day].net = report.dailyBreakdown[day].income - report.dailyBreakdown[day].expenses;
    });

    report.netFlow = report.totalIncome - report.totalExpenses;

    return report;
  }

  async getUserCashRegisterReport(userId: number, startDate?: Date, endDate?: Date): Promise<CashRegister[]> {
    const query = this.cashRegisterRepository.createQueryBuilder('cr')
      .leftJoinAndSelect('cr.user', 'user')
      .leftJoinAndSelect('cr.movements', 'movements')
      .where('cr.userId = :userId', { userId });

    if (startDate && endDate) {
      query.andWhere('cr.openedAt BETWEEN :startDate AND :endDate', { startDate, endDate });
    }

    query.orderBy('cr.openedAt', 'DESC');

    const entities = await query.getMany();
    return entities.map(entity => this.toDomain(entity));
  }

  private toDomain(entity: CashRegisterEntity): CashRegister {
    return new CashRegister({
      id: entity.id,
      name: entity.name,
      location: entity.location,
      userId: entity.userId,
      status: entity.status,
      openingAmount: Number(entity.openingAmount),
      currentAmount: Number(entity.currentAmount),
      expectedAmount: Number(entity.expectedAmount),
      totalSales: Number(entity.totalSales),
      totalExpenses: Number(entity.totalExpenses),
      totalWithdrawals: Number(entity.totalWithdrawals),
      totalDeposits: Number(entity.totalDeposits),
      openedAt: entity.openedAt,
      closedAt: entity.closedAt,
      notes: entity.notes,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      movements: entity.movements ? entity.movements.map(m => 
        new CashMovement({
          id: m.id,
          cashRegisterId: m.cashRegisterId,
          type: m.type,
          amount: Number(m.amount),
          description: m.description,
          reference: m.reference,
          userId: m.userId,
          createdAt: m.createdAt,
          cashRegister: undefined,
        })
      ) : [],
    });
  }

  private toEntity(domain: CashRegister): CashRegisterEntity {
    const entity = new CashRegisterEntity();
    if (domain.id) entity.id = domain.id;
    entity.name = domain.name;
    entity.location = domain.location;
    entity.userId = domain.userId;
    entity.status = domain.status;
    entity.openingAmount = domain.openingAmount;
    entity.currentAmount = domain.currentAmount;
    entity.expectedAmount = domain.expectedAmount;
    entity.totalSales = domain.totalSales;
    entity.totalExpenses = domain.totalExpenses;
    entity.totalWithdrawals = domain.totalWithdrawals;
    entity.totalDeposits = domain.totalDeposits;
    entity.openedAt = domain.openedAt;
    entity.closedAt = domain.closedAt || undefined;
    entity.notes = domain.notes || undefined;
    entity.createdAt = domain.createdAt;
    entity.updatedAt = domain.updatedAt;
    return entity;
  }
}