import { Injectable, Inject } from '@nestjs/common';
import { InventoryMovementRepository, ProductMovementSummary } from '../../../domain/repositories/inventory-movement.repository';

@Injectable()
export class GetLowStockAlertsUseCase {
  constructor(
    @Inject('InventoryMovementRepository')
    private readonly inventoryMovementRepository: InventoryMovementRepository,
  ) {}

  async execute(threshold: number = 10): Promise<ProductMovementSummary[]> {
    return await this.inventoryMovementRepository.getLowStockAlerts(threshold);
  }
}