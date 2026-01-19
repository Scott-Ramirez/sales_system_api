import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities
import { InventoryMovementEntity } from '../inventory/entities/inventory-movement.entity';

// Repositories
import { TypeOrmInventoryMovementRepository } from '../inventory/repositories/inventory-movement.repository';
import { InventoryMovementRepository } from '../domain/repositories/inventory-movement.repository';

// Use Cases
import { CreateInventoryMovementUseCase } from '../application/use-cases/inventory/create-inventory-movement.use-case';
import { AdjustInventoryUseCase } from '../application/use-cases/inventory/adjust-inventory.use-case';
import { GetInventoryMovementsUseCase } from '../application/use-cases/inventory/get-inventory-movements.use-case';
import { GetProductMovementHistoryUseCase } from '../application/use-cases/inventory/get-product-movement-history.use-case';
import { GetInventoryStatsUseCase } from '../application/use-cases/inventory/get-inventory-stats.use-case';
import { GetLowStockAlertsUseCase } from '../application/use-cases/inventory/get-low-stock-alerts.use-case';
import { GetExpiredProductsUseCase } from '../application/use-cases/inventory/get-expired-products.use-case';
import { GetCurrentStockUseCase } from '../application/use-cases/inventory/get-current-stock.use-case';
import { GetStockMovementTrendUseCase } from '../application/use-cases/inventory/get-stock-movement-trend.use-case';

// Controllers
import { InventoryController } from '../presentation/controllers/inventory.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([InventoryMovementEntity]),
  ],
  controllers: [InventoryController],
  providers: [
    // Repository implementations
    {
      provide: 'InventoryMovementRepository',
      useClass: TypeOrmInventoryMovementRepository,
    },
    // Use Cases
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
    'InventoryMovementRepository',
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