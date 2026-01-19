import { Injectable } from '@nestjs/common';
import { InventoryService } from '../services/inventory.service';
import { InventoryFilters, PaginationOptions } from '../interfaces/inventory.interfaces';

@Injectable()
export class GetInventoryMovementsUseCase {
  constructor(private readonly inventoryService: InventoryService) {}

  async execute(filters?: InventoryFilters, pagination?: PaginationOptions) {
    return await this.inventoryService.getMovements(filters, pagination);
  }
}