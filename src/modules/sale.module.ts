import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Infrastructure
import { SaleEntity } from '../infrastructure/database/sale.entity';
import { SaleItemEntity } from '../infrastructure/database/sale-item.entity';
import { ProductEntity } from '../infrastructure/database/product.entity';
import { TypeOrmSaleRepository } from '../infrastructure/repositories/sale.repository';
import { TypeOrmProductRepository } from '../infrastructure/repositories/product.repository';

// Application - DTOs already exported from controllers
// Application - Use Cases
import {
  CreateSaleUseCase,
  AddSaleItemUseCase,
  RemoveSaleItemUseCase,
  UpdateSaleItemQuantityUseCase,
} from '../application/use-cases/sales/manage-sale-items.use-case';
import {
  ApplyDiscountUseCase,
  RemoveDiscountUseCase,
  ProcessSalePaymentUseCase,
  CancelSaleUseCase,
  RefundSaleUseCase,
} from '../application/use-cases/sales/process-sale.use-case';
import {
  GetSalesUseCase,
  GetSaleByIdUseCase,
  GetSaleBySaleNumberUseCase,
  GetSalesSummaryUseCase,
  GetTopProductsUseCase,
  GetDailySalesUseCase,
  GetMonthlySalesUseCase,
  GetSalesReportUseCase,
  GetProductSalesReportUseCase,
  GetUserSalesReportUseCase,
} from '../application/use-cases/sales/get-sales.use-case';

// Presentation
import { SaleController } from '../presentation/controllers/sale.controller';

// Domain
import { SALE_REPOSITORY, PRODUCT_REPOSITORY } from '../domain/tokens';

@Module({
  imports: [
    TypeOrmModule.forFeature([SaleEntity, SaleItemEntity, ProductEntity]),
  ],
  controllers: [SaleController],
  providers: [
    // Repositories
    {
      provide: SALE_REPOSITORY,
      useClass: TypeOrmSaleRepository,
    },
    {
      provide: PRODUCT_REPOSITORY,
      useClass: TypeOrmProductRepository,
    },
    
    // Sale Management Use Cases
    CreateSaleUseCase,
    AddSaleItemUseCase,
    RemoveSaleItemUseCase,
    UpdateSaleItemQuantityUseCase,
    
    // Payment and Discount Use Cases
    ApplyDiscountUseCase,
    RemoveDiscountUseCase,
    ProcessSalePaymentUseCase,
    CancelSaleUseCase,
    RefundSaleUseCase,
    
    // Query Use Cases
    GetSalesUseCase,
    GetSaleByIdUseCase,
    GetSaleBySaleNumberUseCase,
    GetSalesSummaryUseCase,
    GetTopProductsUseCase,
    GetDailySalesUseCase,
    GetMonthlySalesUseCase,
    GetSalesReportUseCase,
    GetProductSalesReportUseCase,
    GetUserSalesReportUseCase,
  ],
  exports: [
    SALE_REPOSITORY,
    GetSalesUseCase,
    GetSaleByIdUseCase,
    GetSaleBySaleNumberUseCase,
    ProcessSalePaymentUseCase,
  ],
})
export class SaleModule {}