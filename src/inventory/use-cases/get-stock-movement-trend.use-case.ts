import { Injectable } from '@nestjs/common';
import { InventoryService } from '../services/inventory.service';

@Injectable()
export class GetStockMovementTrendUseCase {
  constructor(private readonly inventoryService: InventoryService) {}

  async execute(productId: number, days: number = 30) {
    // Simplified implementation - would need more complex logic for trends
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - days);

    return await this.inventoryService.getMovements({
      productId,
      startDate,
      endDate
    });
  }
}