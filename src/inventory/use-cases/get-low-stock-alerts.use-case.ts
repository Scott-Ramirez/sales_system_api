import { Injectable } from '@nestjs/common';
import { InventoryService } from '../services/inventory.service';

@Injectable()
export class GetLowStockAlertsUseCase {
  constructor(private readonly inventoryService: InventoryService) {}

  async execute(threshold: number = 10) {
    // This would need product information to work properly
    // For now returning empty array
    return [];
  }
}