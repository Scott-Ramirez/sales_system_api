import { Injectable } from '@nestjs/common';
import { InventoryService } from '../services/inventory.service';

@Injectable()
export class GetExpiredProductsUseCase {
  constructor(private readonly inventoryService: InventoryService) {}

  async execute() {
    return await this.inventoryService.getExpiredProducts();
  }
}