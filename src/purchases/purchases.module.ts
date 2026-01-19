import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities
import { Purchase } from './entities/purchase.entity';
import { PurchaseItem } from './entities/purchase-item.entity';

// Repositories
import { TypeOrmPurchaseRepository } from './repositories/typeorm-purchase.repository';
import { PurchaseItemsRepository } from './repositories/purchase-items.repository';

// Use Cases
import { CreatePurchaseUseCase } from './use-cases/create-purchase.use-case';
import {
  GetPurchasesUseCase,
  GetPurchaseByIdUseCase,
  GetPurchaseByNumberUseCase,
  GetPurchasesBySupplierUseCase,
  GetPurchasesByStatusUseCase,
  GetPendingPurchasesUseCase,
  GetOverduePurchasesUseCase,
  GetPurchaseStatsUseCase,
} from './use-cases/get-purchases.use-case';
import {
  UpdatePurchaseUseCase,
  ApprovePurchaseUseCase,
  SendPurchaseOrderUseCase,
  ReceivePurchaseUseCase,
  CancelPurchaseUseCase,
  DeletePurchaseUseCase,
} from './use-cases/manage-purchases.use-case';
import {
  AddPurchaseItemUseCase,
  UpdatePurchaseItemUseCase,
  RemovePurchaseItemUseCase,
} from './use-cases/manage-purchase-items.use-case';

// Controller
import { PurchasesController } from './purchases.controller';

// External modules
import { SuppliersModule } from '../suppliers/suppliers.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Purchase, PurchaseItem]),
    SuppliersModule,
  ],
  controllers: [PurchasesController],
  providers: [
    // Concrete Repositories
    TypeOrmPurchaseRepository,
    PurchaseItemsRepository,
    CreatePurchaseUseCase,
    GetPurchasesUseCase,
    GetPurchaseByIdUseCase,
    GetPurchaseByNumberUseCase,
    GetPurchasesBySupplierUseCase,
    GetPurchasesByStatusUseCase,
    GetPendingPurchasesUseCase,
    GetOverduePurchasesUseCase,
    GetPurchaseStatsUseCase,
    UpdatePurchaseUseCase,
    ApprovePurchaseUseCase,
    SendPurchaseOrderUseCase,
    ReceivePurchaseUseCase,
    CancelPurchaseUseCase,
    DeletePurchaseUseCase,
    AddPurchaseItemUseCase,
    UpdatePurchaseItemUseCase,
    RemovePurchaseItemUseCase,
  ],
  exports: [
    TypeOrmPurchaseRepository,
    PurchaseItemsRepository,
    GetPurchaseByIdUseCase,
    GetPurchasesBySupplierUseCase,
  ],
})
export class PurchasesModule {}