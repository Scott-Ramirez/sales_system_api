import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryController } from './inventory.controller';
import { InventoryService } from './services/inventory.service';
import { InventoryMovementEntity } from './entities/inventory-movement.entity';
import { CreateInventoryMovementUseCase } from './use-cases/create-inventory-movement.use-case';
import { AdjustInventoryUseCase } from './use-cases/adjust-inventory.use-case';
import { GetInventoryMovementsUseCase } from './use-cases/get-inventory-movements.use-case';
import { GetProductMovementHistoryUseCase } from './use-cases/get-product-movement-history.use-case';
import { GetInventoryStatsUseCase } from './use-cases/get-inventory-stats.use-case';
import { GetLowStockAlertsUseCase } from './use-cases/get-low-stock-alerts.use-case';
import { GetExpiredProductsUseCase } from './use-cases/get-expired-products.use-case';
import { GetCurrentStockUseCase } from './use-cases/get-current-stock.use-case';
import { GetStockMovementTrendUseCase } from './use-cases/get-stock-movement-trend.use-case';

@Module({
  imports: [
    TypeOrmModule.forFeature([InventoryMovementEntity]),
  ],
  controllers: [InventoryController],
  providers: [
    InventoryService,
    CreateInventoryMovementUseCase,
    AdjustInventoryUseCase,
    GetInventoryMovementsUseCase,
    GetProductMovementHistoryUseCase,
    GetInventoryStatsUseCase,
    GetLowStockAlertsUseCase,
    GetExpiredProductsUseCase,
    GetCurrentStockUseCase,
    GetStockMovementTrendUseCase,
  ],
  exports: [
    InventoryService,
    CreateInventoryMovementUseCase,
    AdjustInventoryUseCase,
    GetInventoryMovementsUseCase,
    GetProductMovementHistoryUseCase,
    GetInventoryStatsUseCase,
    GetLowStockAlertsUseCase,
    GetExpiredProductsUseCase,
    GetCurrentStockUseCase,
    GetStockMovementTrendUseCase,
  ],
})
export class InventoryModule {}