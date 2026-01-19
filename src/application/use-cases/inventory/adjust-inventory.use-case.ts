import { Injectable, Inject } from '@nestjs/common';
import { InventoryMovement, MovementReason } from '../../../domain/entities/inventory-movement';
import { InventoryMovementRepository } from '../../../domain/repositories/inventory-movement.repository';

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
    @Inject('InventoryMovementRepository')
    private readonly inventoryMovementRepository: InventoryMovementRepository,
  ) {}

  async execute(request: AdjustInventoryRequest): Promise<InventoryMovement> {
    if (request.newQuantity < 0) {
      throw new Error('La cantidad no puede ser negativa');
    }

    // Obtener el stock actual del producto
    const currentStock = await this.inventoryMovementRepository.calculateCurrentStock(request.productId);
    
    if (currentStock === request.newQuantity) {
      throw new Error('La nueva cantidad es igual a la cantidad actual');
    }

    // Crear ajuste de inventario
    const movement = InventoryMovement.createAdjustment(
      request.productId,
      request.reason,
      currentStock,
      request.newQuantity,
      request.userId,
      {
        notes: request.notes,
      },
    );

    return await this.inventoryMovementRepository.create(movement);
  }
}