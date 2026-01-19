import { Injectable } from '@nestjs/common';
import { InventoryService } from '../services/inventory.service';

@Injectable()
export class GetCurrentStockUseCase {
  constructor(private readonly inventoryService: InventoryService) {}

  async execute(productId: number) {
    return await this.inventoryService.getCurrentStock(productId);
  }
}