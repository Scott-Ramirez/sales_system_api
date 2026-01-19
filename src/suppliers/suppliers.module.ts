import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Supplier } from './entities/supplier.entity';
import { SuppliersController } from './suppliers.controller';
import { TypeOrmSupplierRepository } from './repositories/typeorm-supplier.repository';

// Use Cases
import { CreateSupplierUseCase } from './use-cases/create-supplier.use-case';
import {
  GetSuppliersUseCase,
  GetSupplierByIdUseCase,
  GetSupplierByNameUseCase,
  GetActiveSupplierUseCase,
  GetSupplierStatsUseCase,
} from './use-cases/get-suppliers.use-case';
import {
  UpdateSupplierUseCase,
  DeleteSupplierUseCase,
  ToggleSupplierStatusUseCase,
} from './use-cases/update-supplier.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([Supplier])],
  controllers: [SuppliersController],
  providers: [
    TypeOrmSupplierRepository,
    // Use Cases
    CreateSupplierUseCase,
    GetSuppliersUseCase,
    GetSupplierByIdUseCase,
    GetSupplierByNameUseCase,
    GetActiveSupplierUseCase,
    GetSupplierStatsUseCase,
    UpdateSupplierUseCase,
    DeleteSupplierUseCase,
    ToggleSupplierStatusUseCase,
  ],
  exports: [
    TypeOrmModule,
    TypeOrmSupplierRepository,
    GetSupplierByIdUseCase,
    GetActiveSupplierUseCase,
  ],
})
export class SuppliersModule {}