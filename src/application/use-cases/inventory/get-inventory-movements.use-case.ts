import { Injectable, Inject } from '@nestjs/common';
import { InventoryMovement } from '../../../domain/entities/inventory-movement';
import { InventoryMovementRepository, InventoryMovementFilters, InventoryMovementPagination } from '../../../domain/repositories/inventory-movement.repository';

@Injectable()
export class GetInventoryMovementsUseCase {
  constructor(
    @Inject('InventoryMovementRepository')
    private readonly inventoryMovementRepository: InventoryMovementRepository,
  ) {}

  async execute(
    filters?: InventoryMovementFilters,
    pagination?: InventoryMovementPagination,
  ): Promise<{ movements: InventoryMovement[]; total: number }> {
    return await this.inventoryMovementRepository.findAll(filters, pagination);
  }
}