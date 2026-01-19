import { Injectable, Inject } from '@nestjs/common';
import { InventoryMovementRepository } from '../../../domain/repositories/inventory-movement.repository';

@Injectable()
export class GetCurrentStockUseCase {
  constructor(
    @Inject('InventoryMovementRepository')
    private readonly inventoryMovementRepository: InventoryMovementRepository,
  ) {}

  async execute(productId: number): Promise<number> {
    return await this.inventoryMovementRepository.calculateCurrentStock(productId);
  }
}