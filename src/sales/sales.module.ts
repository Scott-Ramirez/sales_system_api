import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Import ProductsModule to get ProductService
import { ProductsModule } from '../products/products.module';

// Infrastructure
import { SaleEntity } from './entities/sale.entity';
import { SaleItemEntity } from './entities/sale-item.entity';
import { TypeOrmSaleRepository } from './repositories/sale.repository';

// Domain tokens
import { SALE_REPOSITORY } from '../domain/tokens';

// Application - DTOs already exported from controllers
// Application - Use Cases
import {
  CreateSaleUseCase,
  AddSaleItemUseCase,
  RemoveSaleItemUseCase,
  UpdateSaleItemQuantityUseCase,
} from './use-cases/manage-sale-items.use-case';
import {
  ApplyDiscountUseCase,
  RemoveDiscountUseCase,
  ProcessSalePaymentUseCase,
  CancelSaleUseCase,
  RefundSaleUseCase,
} from './use-cases/process-sale.use-case';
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
} from './use-cases/get-sales.use-case';

// Presentation
import { SalesController } from './sales.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([SaleEntity, SaleItemEntity]),
    ProductsModule, // Import to get ProductService
  ],
  controllers: [SalesController],
  providers: [
    // Repositories
    {
      provide: SALE_REPOSITORY,
      useClass: TypeOrmSaleRepository,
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
export class SalesModule {}