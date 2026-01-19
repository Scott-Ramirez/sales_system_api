import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { InventoryMovementEntity, MovementType, MovementReason, InventoryMovement } from '../entities/inventory-movement.entity';

export interface CreateInventoryMovementRequest {
  productId: number;
  type: MovementType;
  reason: MovementReason;
  quantity: number;
  unitCost?: number;
  referenceId?: number;
  referenceType?: string;
  notes?: string;
  location?: string;
  batchNumber?: string;
  expirationDate?: Date;
  userId: number;
}

@Injectable()
export class CreateInventoryMovementUseCase {
  constructor(
    @InjectRepository(InventoryMovementEntity)
    private readonly inventoryMovementRepository: Repository<InventoryMovementEntity>,
  ) {}

  async execute(request: CreateInventoryMovementRequest): Promise<InventoryMovementEntity> {
    // Calcular stock actual
    const movements = await this.inventoryMovementRepository.find({
      where: { productId: request.productId },
      order: { createdAt: 'ASC' }
    });
    
    const currentStock = movements.reduce((total, movement) => {
      return movement.type === MovementType.IN || movement.type === MovementType.ENTRY ? 
        total + movement.quantity : total - movement.quantity;
    }, 0);
    
    let newQuantity: number;
    switch (request.type) {
      case MovementType.IN:
      case MovementType.ENTRY:
        newQuantity = currentStock + request.quantity;
        break;
      case MovementType.OUT:
      case MovementType.EXIT:
        if (currentStock < request.quantity) {
          throw new Error(`Stock insuficiente. Stock actual: ${currentStock}, cantidad solicitada: ${request.quantity}`);
        }
        newQuantity = currentStock - request.quantity;
        break;
      case MovementType.TRANSFER:
        if (currentStock < request.quantity) {
          throw new Error(`Stock insuficiente para transferencia. Stock actual: ${currentStock}, cantidad solicitada: ${request.quantity}`);
        }
        newQuantity = currentStock - request.quantity;
        break;
      default:
        throw new Error(`Tipo de movimiento no soportado: ${request.type}`);
    }

    // Crear movimiento
    const movement = new InventoryMovementEntity();
    movement.productId = request.productId;
    movement.type = request.type;
    movement.reason = request.reason;
    movement.quantity = request.quantity;
    movement.previousQuantity = currentStock;
    movement.newQuantity = newQuantity;
    movement.unitCost = request.unitCost;
    movement.totalCost = request.unitCost ? request.unitCost * request.quantity : undefined;
    movement.notes = request.notes;
    movement.location = request.location;
    movement.batchNumber = request.batchNumber;
    movement.expirationDate = request.expirationDate;
    movement.referenceId = request.referenceId;
    movement.referenceType = request.referenceType;
    movement.userId = request.userId;

    return await this.inventoryMovementRepository.save(movement);
  }
}