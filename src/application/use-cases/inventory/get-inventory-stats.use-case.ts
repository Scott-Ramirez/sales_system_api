import { Injectable, Inject } from '@nestjs/common';
import { InventoryMovementRepository, InventoryStats } from '../../../domain/repositories/inventory-movement.repository';

@Injectable()
export class GetInventoryStatsUseCase {
  constructor(
    @Inject('InventoryMovementRepository')
    private readonly inventoryMovementRepository: InventoryMovementRepository,
  ) {}

  async execute(startDate?: Date, endDate?: Date): Promise<InventoryStats> {
    return await this.inventoryMovementRepository.getInventoryStats(startDate, endDate);
  }
}