import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThan, LessThan } from 'typeorm';
import { InventoryMovementEntity, MovementType } from '../entities/inventory-movement.entity';
import { 
  InventoryFilters, 
  PaginationOptions, 
  StockInfo, 
  InventoryStats,
  ProductAlert,
  MovementHistory
} from '../interfaces/inventory.interfaces';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(InventoryMovementEntity)
    private readonly movementRepository: Repository<InventoryMovementEntity>,
  ) {}

  // Calculate current stock for a product
  async getCurrentStock(productId: number): Promise<StockInfo> {
    const movements = await this.movementRepository.find({
      where: { productId },
      order: { createdAt: 'ASC' }
    });

    const totalIn = movements
      .filter(m => m.type === MovementType.IN || m.type === MovementType.ENTRY)
      .reduce((sum, m) => sum + m.quantity, 0);

    const totalOut = movements
      .filter(m => m.type === MovementType.OUT || m.type === MovementType.EXIT)
      .reduce((sum, m) => sum + m.quantity, 0);

    const currentStock = totalIn - totalOut;
    const lastMovement = movements.length > 0 ? movements[movements.length - 1].createdAt : undefined;

    return {
      productId,
      currentStock,
      totalIn,
      totalOut,
      lastMovement
    };
  }

  // Get inventory movements with filters
  async getMovements(filters?: InventoryFilters, pagination?: PaginationOptions) {
    const queryBuilder = this.movementRepository.createQueryBuilder('movement');

    // Apply filters
    if (filters?.productId) {
      queryBuilder.andWhere('movement.productId = :productId', { productId: filters.productId });
    }
    if (filters?.type) {
      queryBuilder.andWhere('movement.type = :type', { type: filters.type });
    }
    if (filters?.reason) {
      queryBuilder.andWhere('movement.reason = :reason', { reason: filters.reason });
    }
    if (filters?.userId) {
      queryBuilder.andWhere('movement.userId = :userId', { userId: filters.userId });
    }
    if (filters?.location) {
      queryBuilder.andWhere('movement.location = :location', { location: filters.location });
    }
    if (filters?.startDate) {
      queryBuilder.andWhere('movement.createdAt >= :startDate', { startDate: filters.startDate });
    }
    if (filters?.endDate) {
      queryBuilder.andWhere('movement.createdAt <= :endDate', { endDate: filters.endDate });
    }

    // Apply pagination
    if (pagination?.page && pagination?.limit) {
      const skip = (pagination.page - 1) * pagination.limit;
      queryBuilder.skip(skip).take(pagination.limit);
    }

    queryBuilder.orderBy('movement.createdAt', 'DESC');

    const [movements, total] = await queryBuilder.getManyAndCount();
    return { movements, total };
  }

  // Create inventory movement
  async createMovement(data: {
    productId: number;
    type: MovementType;
    reason: string;
    quantity: number;
    userId: number;
    notes?: string;
    location?: string;
    unitCost?: number;
    referenceId?: number;
    referenceType?: string;
    batchNumber?: string;
    expirationDate?: Date;
  }): Promise<InventoryMovementEntity> {
    const currentStockInfo = await this.getCurrentStock(data.productId);
    
    // Validation for OUT movements
    if ((data.type === MovementType.OUT || data.type === MovementType.EXIT) && 
        currentStockInfo.currentStock < data.quantity) {
      throw new Error(`Stock insuficiente. Stock actual: ${currentStockInfo.currentStock}, cantidad solicitada: ${data.quantity}`);
    }

    const newQuantity = data.type === MovementType.IN || data.type === MovementType.ENTRY
      ? currentStockInfo.currentStock + data.quantity
      : currentStockInfo.currentStock - data.quantity;

    const movement = new InventoryMovementEntity();
    movement.productId = data.productId;
    movement.type = data.type;
    movement.reason = data.reason as any;
    movement.quantity = data.quantity;
    movement.previousQuantity = currentStockInfo.currentStock;
    movement.newQuantity = newQuantity;
    movement.userId = data.userId;
    movement.notes = data.notes;
    movement.location = data.location;
    movement.unitCost = data.unitCost;
    movement.totalCost = data.unitCost ? data.unitCost * data.quantity : undefined;
    movement.referenceId = data.referenceId;
    movement.referenceType = data.referenceType;
    movement.batchNumber = data.batchNumber;
    movement.expirationDate = data.expirationDate;

    return await this.movementRepository.save(movement);
  }

  // Adjust inventory
  async adjustInventory(data: {
    productId: number;
    newQuantity: number;
    reason: string;
    userId: number;
    notes?: string;
  }): Promise<InventoryMovementEntity> {
    const currentStockInfo = await this.getCurrentStock(data.productId);
    
    if (currentStockInfo.currentStock === data.newQuantity) {
      throw new Error('La nueva cantidad es igual a la cantidad actual');
    }

    const difference = data.newQuantity - currentStockInfo.currentStock;
    const type = difference > 0 ? MovementType.IN : MovementType.OUT;
    const quantity = Math.abs(difference);

    return await this.createMovement({
      productId: data.productId,
      type,
      reason: data.reason,
      quantity,
      userId: data.userId,
      notes: data.notes
    });
  }

  // Get inventory statistics
  async getInventoryStats(startDate?: Date, endDate?: Date): Promise<InventoryStats> {
    const queryBuilder = this.movementRepository.createQueryBuilder('movement');

    if (startDate) {
      queryBuilder.andWhere('movement.createdAt >= :startDate', { startDate });
    }
    if (endDate) {
      queryBuilder.andWhere('movement.createdAt <= :endDate', { endDate });
    }

    const [movements, totalMovements] = await queryBuilder.getManyAndCount();
    
    const uniqueProducts = new Set(movements.map(m => m.productId));
    const totalValue = movements
      .filter(m => m.totalCost)
      .reduce((sum, m) => sum + (m.totalCost || 0), 0);

    return {
      totalMovements,
      totalProducts: uniqueProducts.size,
      lowStockProducts: 0, // Would need product min stock info
      totalValue
    };
  }

  // Get expired products
  async getExpiredProducts(): Promise<InventoryMovementEntity[]> {
    const today = new Date();
    return await this.movementRepository.find({
      where: {
        expirationDate: LessThan(today)
      },
      order: { expirationDate: 'ASC' }
    });
  }

  // Get product movement history
  async getProductMovementHistory(productId: number, pagination?: PaginationOptions): Promise<MovementHistory> {
    const queryBuilder = this.movementRepository.createQueryBuilder('movement')
      .where('movement.productId = :productId', { productId })
      .orderBy('movement.createdAt', 'DESC');

    if (pagination?.page && pagination?.limit) {
      const skip = (pagination.page - 1) * pagination.limit;
      queryBuilder.skip(skip).take(pagination.limit);
    }

    const [movements, total] = await queryBuilder.getManyAndCount();
    const currentStockInfo = await this.getCurrentStock(productId);

    return {
      movements,
      total,
      currentStock: currentStockInfo.currentStock
    };
  }
}