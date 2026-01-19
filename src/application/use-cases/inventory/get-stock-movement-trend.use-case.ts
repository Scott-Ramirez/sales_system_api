import { Injectable, Inject } from '@nestjs/common';
import { InventoryMovementRepository } from '../../../domain/repositories/inventory-movement.repository';

@Injectable()
export class GetStockMovementTrendUseCase {
  constructor(
    @Inject('InventoryMovementRepository')
    private readonly inventoryMovementRepository: InventoryMovementRepository,
  ) {}

  async execute(productId: number, days: number = 30): Promise<{ date: string; quantity: number; movement: number }[]> {
    return await this.inventoryMovementRepository.getStockMovementTrend(productId, days);
  }
}