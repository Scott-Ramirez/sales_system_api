import { Injectable, Inject } from '@nestjs/common';
import { InventoryMovement, MovementType, MovementReason } from '../../../domain/entities/inventory-movement';
import { InventoryMovementRepository } from '../../../domain/repositories/inventory-movement.repository';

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
    @Inject('InventoryMovementRepository')
    private readonly inventoryMovementRepository: InventoryMovementRepository,
  ) {}

  async execute(request: CreateInventoryMovementRequest): Promise<InventoryMovement> {
    // Obtener el stock actual del producto
    const currentStock = await this.inventoryMovementRepository.calculateCurrentStock(request.productId);
    
    let movement: InventoryMovement;

    switch (request.type) {
      case MovementType.ENTRY:
        movement = InventoryMovement.createEntry(
          request.productId,
          request.reason,
          request.quantity,
          currentStock,
          request.userId,
          {
            unitCost: request.unitCost,
            notes: request.notes,
            location: request.location,
            batchNumber: request.batchNumber,
            expirationDate: request.expirationDate,
            referenceId: request.referenceId,
            referenceType: request.referenceType,
          },
        );
        break;

      case MovementType.EXIT:
        if (currentStock < request.quantity) {
          throw new Error(`Stock insuficiente. Stock actual: ${currentStock}, cantidad solicitada: ${request.quantity}`);
        }
        movement = InventoryMovement.createExit(
          request.productId,
          request.reason,
          request.quantity,
          currentStock,
          request.userId,
          {
            unitCost: request.unitCost,
            notes: request.notes,
            location: request.location,
            batchNumber: request.batchNumber,
            referenceId: request.referenceId,
            referenceType: request.referenceType,
          },
        );
        break;

      case MovementType.TRANSFER:
        if (currentStock < request.quantity) {
          throw new Error(`Stock insuficiente para transferencia. Stock actual: ${currentStock}, cantidad solicitada: ${request.quantity}`);
        }
        movement = InventoryMovement.createTransfer(
          request.productId,
          request.quantity,
          currentStock,
          request.userId,
          request.location || 'Ubicación origen',
          request.notes || 'Ubicación destino',
          {
            notes: request.notes,
            batchNumber: request.batchNumber,
            referenceId: request.referenceId,
          },
        );
        break;

      default:
        throw new Error(`Tipo de movimiento no soportado: ${request.type}`);
    }

    return await this.inventoryMovementRepository.create(movement);
  }
}