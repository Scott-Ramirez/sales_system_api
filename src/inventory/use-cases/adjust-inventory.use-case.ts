import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { InventoryMovementEntity, MovementReason, MovementType, InventoryMovement } from '../entities/inventory-movement.entity';

export interface AdjustInventoryRequest {
  productId: number;
  newQuantity: number;
  reason: MovementReason;
  notes?: string;
  userId: number;
}

@Injectable()
export class AdjustInventoryUseCase {
  constructor(
    @InjectRepository(InventoryMovementEntity)
    private readonly inventoryMovementRepository: Repository<InventoryMovementEntity>,
  ) {}

  async execute(request: AdjustInventoryRequest): Promise<InventoryMovement> {
    if (request.newQuantity < 0) {
      throw new Error('La cantidad no puede ser negativa');
    }

    // Calcular stock actual
    const movements = await this.inventoryMovementRepository.find({
      where: { productId: request.productId },
      order: { createdAt: 'ASC' }
    });
    
    const currentStock = movements.reduce((total, movement) => {
      return movement.type === MovementType.IN || movement.type === MovementType.ENTRY ? 
        total + movement.quantity : total - movement.quantity;
    }, 0);
    
    if (currentStock === request.newQuantity) {
      throw new Error('La nueva cantidad es igual a la cantidad actual');
    }

    const difference = request.newQuantity - currentStock;

    // Crear ajuste de inventario
    const movement = new InventoryMovementEntity();
    movement.productId = request.productId;
    movement.type = difference > 0 ? MovementType.IN : MovementType.OUT;
    movement.reason = request.reason;
    movement.quantity = Math.abs(difference);
    movement.previousQuantity = currentStock;
    movement.newQuantity = request.newQuantity;
    movement.notes = request.notes;
    movement.userId = request.userId || 1;

    return await this.inventoryMovementRepository.save(movement);
  }
}