import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { InventoryMovementEntity } from '../entities/inventory-movement.entity';
import { InventoryMovement, MovementType, MovementReason } from '../../domain/entities/inventory-movement';
import { 
  InventoryMovementRepository, 
  InventoryMovementFilters, 
  InventoryMovementPagination,
  InventoryStats,
  ProductMovementSummary
} from '../../domain/repositories/inventory-movement.repository';

@Injectable()
export class TypeOrmInventoryMovementRepository implements InventoryMovementRepository {
  constructor(
    @InjectRepository(InventoryMovementEntity)
    private readonly inventoryMovementRepository: Repository<InventoryMovementEntity>,
  ) {}

  async create(movement: InventoryMovement): Promise<InventoryMovement> {
    const entity = this.toEntity(movement);
    const savedEntity = await this.inventoryMovementRepository.save(entity);
    return this.toDomain(savedEntity);
  }

  async findById(id: number): Promise<InventoryMovement | null> {
    const entity = await this.inventoryMovementRepository.findOne({
      where: { id },
      relations: ['product', 'user'],
    });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(
    filters?: InventoryMovementFilters,
    pagination?: InventoryMovementPagination,
  ): Promise<{ movements: InventoryMovement[]; total: number }> {
    const query = this.inventoryMovementRepository.createQueryBuilder('im')
      .leftJoinAndSelect('im.product', 'product')
      .leftJoinAndSelect('im.user', 'user');

    if (filters) {
      if (filters.productId) {
        query.andWhere('im.productId = :productId', { productId: filters.productId });
      }
      if (filters.type) {
        query.andWhere('im.type = :type', { type: filters.type });
      }
      if (filters.reason) {
        query.andWhere('im.reason = :reason', { reason: filters.reason });
      }
      if (filters.userId) {
        query.andWhere('im.userId = :userId', { userId: filters.userId });
      }
      if (filters.location) {
        query.andWhere('im.location LIKE :location', { location: `%${filters.location}%` });
      }
      if (filters.startDate && filters.endDate) {
        query.andWhere('im.createdAt BETWEEN :startDate AND :endDate', {
          startDate: filters.startDate,
          endDate: filters.endDate,
        });
      }
      if (filters.referenceId && filters.referenceType) {
        query.andWhere('im.referenceId = :referenceId', { referenceId: filters.referenceId });
        query.andWhere('im.referenceType = :referenceType', { referenceType: filters.referenceType });
      }
      if (filters.batchNumber) {
        query.andWhere('im.batchNumber = :batchNumber', { batchNumber: filters.batchNumber });
      }
    }

    if (pagination) {
      const skip = (pagination.page - 1) * pagination.limit;
      query.skip(skip).take(pagination.limit);

      const sortBy = pagination.sortBy || 'createdAt';
      const sortOrder = pagination.sortOrder || 'DESC';
      query.orderBy(`im.${sortBy}`, sortOrder);
    } else {
      query.orderBy('im.createdAt', 'DESC');
    }

    const [entities, total] = await query.getManyAndCount();
    const movements = entities.map(entity => this.toDomain(entity));

    return { movements, total };
  }

  async findByProduct(productId: number, limit?: number): Promise<InventoryMovement[]> {
    const query = this.inventoryMovementRepository.createQueryBuilder('im')
      .leftJoinAndSelect('im.product', 'product')
      .leftJoinAndSelect('im.user', 'user')
      .where('im.productId = :productId', { productId })
      .orderBy('im.createdAt', 'DESC');

    if (limit) {
      query.limit(limit);
    }

    const entities = await query.getMany();
    return entities.map(entity => this.toDomain(entity));
  }

  async findByUser(userId: number, limit?: number): Promise<InventoryMovement[]> {
    const query = this.inventoryMovementRepository.createQueryBuilder('im')
      .leftJoinAndSelect('im.product', 'product')
      .leftJoinAndSelect('im.user', 'user')
      .where('im.userId = :userId', { userId })
      .orderBy('im.createdAt', 'DESC');

    if (limit) {
      query.limit(limit);
    }

    const entities = await query.getMany();
    return entities.map(entity => this.toDomain(entity));
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<InventoryMovement[]> {
    const entities = await this.inventoryMovementRepository.find({
      where: {
        createdAt: Between(startDate, endDate),
      },
      relations: ['product', 'user'],
      order: { createdAt: 'DESC' },
    });
    return entities.map(entity => this.toDomain(entity));
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.inventoryMovementRepository.delete(id);
    return result.affected! > 0;
  }

  async getProductMovementHistory(productId: number, startDate?: Date, endDate?: Date): Promise<InventoryMovement[]> {
    const query = this.inventoryMovementRepository.createQueryBuilder('im')
      .leftJoinAndSelect('im.product', 'product')
      .leftJoinAndSelect('im.user', 'user')
      .where('im.productId = :productId', { productId });

    if (startDate && endDate) {
      query.andWhere('im.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate });
    }

    query.orderBy('im.createdAt', 'ASC');

    const entities = await query.getMany();
    return entities.map(entity => this.toDomain(entity));
  }

  async getMovementsByType(type: MovementType, startDate?: Date, endDate?: Date): Promise<InventoryMovement[]> {
    const query = this.inventoryMovementRepository.createQueryBuilder('im')
      .leftJoinAndSelect('im.product', 'product')
      .leftJoinAndSelect('im.user', 'user')
      .where('im.type = :type', { type });

    if (startDate && endDate) {
      query.andWhere('im.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate });
    }

    query.orderBy('im.createdAt', 'DESC');

    const entities = await query.getMany();
    return entities.map(entity => this.toDomain(entity));
  }

  async getMovementsByReason(reason: MovementReason, startDate?: Date, endDate?: Date): Promise<InventoryMovement[]> {
    const query = this.inventoryMovementRepository.createQueryBuilder('im')
      .leftJoinAndSelect('im.product', 'product')
      .leftJoinAndSelect('im.user', 'user')
      .where('im.reason = :reason', { reason });

    if (startDate && endDate) {
      query.andWhere('im.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate });
    }

    query.orderBy('im.createdAt', 'DESC');

    const entities = await query.getMany();
    return entities.map(entity => this.toDomain(entity));
  }

  async getInventoryStats(startDate?: Date, endDate?: Date): Promise<InventoryStats> {
    const query = this.inventoryMovementRepository.createQueryBuilder('im');

    if (startDate && endDate) {
      query.where('im.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate });
    }

    const movements = await query.getMany();

    const stats: InventoryStats = {
      totalEntries: 0,
      totalExits: 0,
      totalAdjustments: 0,
      totalTransfers: 0,
      netMovement: 0,
      valueMovement: 0,
    };

    movements.forEach(movement => {
      const quantity = Number(movement.quantity);
      const totalCost = Number(movement.totalCost || 0);

      switch (movement.type) {
        case MovementType.ENTRY:
          stats.totalEntries += quantity;
          stats.netMovement += quantity;
          stats.valueMovement += totalCost;
          break;
        case MovementType.EXIT:
          stats.totalExits += quantity;
          stats.netMovement -= quantity;
          stats.valueMovement -= totalCost;
          break;
        case MovementType.ADJUSTMENT:
          stats.totalAdjustments += quantity;
          break;
        case MovementType.TRANSFER:
          stats.totalTransfers += quantity;
          break;
      }
    });

    return stats;
  }

  async getProductMovementSummary(startDate?: Date, endDate?: Date): Promise<ProductMovementSummary[]> {
    const query = this.inventoryMovementRepository.createQueryBuilder('im')
      .leftJoinAndSelect('im.product', 'product');

    if (startDate && endDate) {
      query.where('im.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate });
    }

    const movements = await query.getMany();

    const summaryMap = new Map<number, ProductMovementSummary>();

    movements.forEach(movement => {
      const productId = movement.productId;
      const quantity = Number(movement.quantity);

      if (!summaryMap.has(productId)) {
        summaryMap.set(productId, {
          productId,
          productName: movement.product.name,
          currentStock: 0,
          totalEntries: 0,
          totalExits: 0,
          netMovement: 0,
          lastMovementDate: movement.createdAt,
          averageCost: 0,
        });
      }

      const summary = summaryMap.get(productId)!;

      switch (movement.type) {
        case MovementType.ENTRY:
          summary.totalEntries += quantity;
          summary.netMovement += quantity;
          break;
        case MovementType.EXIT:
          summary.totalExits += quantity;
          summary.netMovement -= quantity;
          break;
      }

      if (movement.createdAt > summary.lastMovementDate) {
        summary.lastMovementDate = movement.createdAt;
      }
    });

    // Calcular stock actual para cada producto
    for (const [productId, summary] of summaryMap) {
      summary.currentStock = await this.calculateCurrentStock(productId);
    }

    return Array.from(summaryMap.values());
  }

  async getLowStockAlerts(threshold: number): Promise<ProductMovementSummary[]> {
    const summaries = await this.getProductMovementSummary();
    return summaries.filter(summary => summary.currentStock <= threshold);
  }

  async getExpiredProductsReport(): Promise<InventoryMovement[]> {
    const today = new Date();
    const entities = await this.inventoryMovementRepository.find({
      where: {
        expirationDate: Between(new Date('1900-01-01'), today),
      },
      relations: ['product', 'user'],
      order: { expirationDate: 'ASC' },
    });
    return entities.map(entity => this.toDomain(entity));
  }

  async createBulkMovements(movements: InventoryMovement[]): Promise<InventoryMovement[]> {
    const entities = movements.map(movement => this.toEntity(movement));
    const savedEntities = await this.inventoryMovementRepository.save(entities);
    return savedEntities.map(entity => this.toDomain(entity));
  }

  async adjustInventoryForProduct(
    productId: number,
    newQuantity: number,
    reason: MovementReason,
    userId: number,
    notes?: string,
  ): Promise<InventoryMovement> {
    const currentStock = await this.calculateCurrentStock(productId);
    const movement = InventoryMovement.createAdjustment(productId, reason, currentStock, newQuantity, userId, { notes });
    return await this.create(movement);
  }

  async getMovementsByReference(referenceType: string, referenceId: number): Promise<InventoryMovement[]> {
    const entities = await this.inventoryMovementRepository.find({
      where: {
        referenceType,
        referenceId,
      },
      relations: ['product', 'user'],
      order: { createdAt: 'DESC' },
    });
    return entities.map(entity => this.toDomain(entity));
  }

  async getRecentMovements(limit: number): Promise<InventoryMovement[]> {
    const entities = await this.inventoryMovementRepository.find({
      relations: ['product', 'user'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
    return entities.map(entity => this.toDomain(entity));
  }

  async getUserMovementSummary(
    userId: number,
    startDate?: Date,
    endDate?: Date,
  ): Promise<{ user: any; movements: number; totalValue: number }> {
    const query = this.inventoryMovementRepository.createQueryBuilder('im')
      .leftJoinAndSelect('im.user', 'user')
      .where('im.userId = :userId', { userId });

    if (startDate && endDate) {
      query.andWhere('im.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate });
    }

    const movements = await query.getMany();

    const totalValue = movements.reduce((sum, movement) => {
      return sum + Number(movement.totalCost || 0);
    }, 0);

    return {
      user: movements.length > 0 ? movements[0].user : null,
      movements: movements.length,
      totalValue,
    };
  }

  async calculateCurrentStock(productId: number): Promise<number> {
    const result = await this.inventoryMovementRepository
      .createQueryBuilder('im')
      .select('SUM(CASE WHEN im.type IN (:...entryTypes) THEN im.quantity ELSE -im.quantity END)', 'currentStock')
      .where('im.productId = :productId', { productId })
      .setParameters({
        entryTypes: [MovementType.ENTRY, MovementType.ADJUSTMENT],
      })
      .getRawOne();

    return Number(result?.currentStock || 0);
  }

  async calculateStockAtDate(productId: number, date: Date): Promise<number> {
    const result = await this.inventoryMovementRepository
      .createQueryBuilder('im')
      .select('SUM(CASE WHEN im.type IN (:...entryTypes) THEN im.quantity ELSE -im.quantity END)', 'stockAtDate')
      .where('im.productId = :productId', { productId })
      .andWhere('im.createdAt <= :date', { date })
      .setParameters({
        entryTypes: [MovementType.ENTRY, MovementType.ADJUSTMENT],
      })
      .getRawOne();

    return Number(result?.stockAtDate || 0);
  }

  async getStockMovementTrend(productId: number, days: number): Promise<{ date: string; quantity: number; movement: number }[]> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - days);

    const movements = await this.inventoryMovementRepository.find({
      where: {
        productId,
        createdAt: Between(startDate, endDate),
      },
      order: { createdAt: 'ASC' },
    });

    const trend: { date: string; quantity: number; movement: number }[] = [];
    let currentStock = await this.calculateStockAtDate(productId, startDate);

    // Generar datos para cada día
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      
      // Calcular movimientos del día
      const dayMovements = movements.filter(m => 
        m.createdAt.toISOString().split('T')[0] === dateStr
      );

      const dayNetMovement = dayMovements.reduce((sum, movement) => {
        const quantity = Number(movement.quantity);
        return movement.type === MovementType.ENTRY ? sum + quantity : sum - quantity;
      }, 0);

      currentStock += dayNetMovement;

      trend.push({
        date: dateStr,
        quantity: currentStock,
        movement: dayNetMovement,
      });
    }

    return trend;
  }

  private toDomain(entity: InventoryMovementEntity): InventoryMovement {
    return new InventoryMovement({
      id: entity.id,
      productId: entity.productId,
      type: entity.type,
      reason: entity.reason,
      quantity: Number(entity.quantity),
      previousQuantity: Number(entity.previousQuantity),
      newQuantity: Number(entity.newQuantity),
      unitCost: entity.unitCost ? Number(entity.unitCost) : undefined,
      totalCost: entity.totalCost ? Number(entity.totalCost) : undefined,
      referenceId: entity.referenceId,
      referenceType: entity.referenceType,
      notes: entity.notes,
      location: entity.location,
      batchNumber: entity.batchNumber,
      expirationDate: entity.expirationDate,
      userId: entity.userId,
      createdAt: entity.createdAt,
      product: entity.product,
      user: entity.user,
    });
  }

  private toEntity(domain: InventoryMovement): InventoryMovementEntity {
    const entity = new InventoryMovementEntity();
    if (domain.id) entity.id = domain.id;
    entity.productId = domain.productId;
    entity.type = domain.type;
    entity.reason = domain.reason;
    entity.quantity = domain.quantity;
    entity.previousQuantity = domain.previousQuantity;
    entity.newQuantity = domain.newQuantity;
    entity.unitCost = domain.unitCost;
    entity.totalCost = domain.totalCost;
    entity.referenceId = domain.referenceId;
    entity.referenceType = domain.referenceType;
    entity.notes = domain.notes;
    entity.location = domain.location;
    entity.batchNumber = domain.batchNumber;
    entity.expirationDate = domain.expirationDate;
    entity.userId = domain.userId;
    entity.createdAt = domain.createdAt;
    return entity;
  }
}