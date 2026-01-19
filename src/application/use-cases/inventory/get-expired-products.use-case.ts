import { Injectable, Inject } from '@nestjs/common';
import { InventoryMovement } from '../../../domain/entities/inventory-movement';
import { InventoryMovementRepository } from '../../../domain/repositories/inventory-movement.repository';

@Injectable()
export class GetExpiredProductsUseCase {
  constructor(
    @Inject('InventoryMovementRepository')
    private readonly inventoryMovementRepository: InventoryMovementRepository,
  ) {}

  async execute(): Promise<InventoryMovement[]> {
    return await this.inventoryMovementRepository.getExpiredProductsReport();
  }
}