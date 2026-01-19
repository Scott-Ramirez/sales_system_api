import { Injectable, Inject } from '@nestjs/common';
import { InventoryMovement } from '../../../domain/entities/inventory-movement';
import { InventoryMovementRepository } from '../../../domain/repositories/inventory-movement.repository';

@Injectable()
export class GetProductMovementHistoryUseCase {
  constructor(
    @Inject('InventoryMovementRepository')
    private readonly inventoryMovementRepository: InventoryMovementRepository,
  ) {}

  async execute(productId: number, startDate?: Date, endDate?: Date): Promise<InventoryMovement[]> {
    return await this.inventoryMovementRepository.getProductMovementHistory(productId, startDate, endDate);
  }
}