import { Injectable } from '@nestjs/common';
import { InventoryService } from '../services/inventory.service';
import { PaginationOptions } from '../interfaces/inventory.interfaces';

@Injectable()
export class GetProductMovementHistoryUseCase {
  constructor(private readonly inventoryService: InventoryService) {}

  async execute(productId: number, pagination?: PaginationOptions) {
    return await this.inventoryService.getProductMovementHistory(productId, pagination);
  }
}