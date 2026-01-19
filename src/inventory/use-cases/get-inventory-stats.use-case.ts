import { Injectable } from '@nestjs/common';
import { InventoryService } from '../services/inventory.service';

@Injectable()
export class GetInventoryStatsUseCase {
  constructor(private readonly inventoryService: InventoryService) {}

  async execute(startDate?: Date, endDate?: Date) {
    return await this.inventoryService.getInventoryStats(startDate, endDate);
  }
}