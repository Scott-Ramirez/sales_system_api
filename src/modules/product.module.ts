import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Infrastructure
import { ProductEntity } from '../infrastructure/database/product.entity';
import { CategoryEntity } from '../infrastructure/database/category.entity';
import { TypeOrmProductRepository } from '../infrastructure/repositories/product.repository';
import { TypeOrmCategoryRepository } from '../infrastructure/repositories/category.repository';

// Application
import { CreateProductUseCase } from '../application/use-cases/create-product.use-case';
import { 
  GetProductsUseCase, 
  GetProductByIdUseCase, 
  GetProductByBarcodeUseCase, 
  GetLowStockProductsUseCase, 
  GetFeaturedProductsUseCase 
} from '../application/use-cases/get-products.use-case';
import { 
  UpdateProductUseCase, 
  DeleteProductUseCase, 
  UpdateStockUseCase 
} from '../application/use-cases/update-product.use-case';

// Presentation
import { ProductController } from '../presentation/controllers/product.controller';

// Domain
import { PRODUCT_REPOSITORY, CATEGORY_REPOSITORY } from '../domain/tokens';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProductEntity, CategoryEntity]),
  ],
  controllers: [ProductController],
  providers: [
    // Repositories
    {
      provide: PRODUCT_REPOSITORY,
      useClass: TypeOrmProductRepository,
    },
    {
      provide: CATEGORY_REPOSITORY,
      useClass: TypeOrmCategoryRepository,
    },
    
    // Use cases
    CreateProductUseCase,
    GetProductsUseCase,
    GetProductByIdUseCase,
    GetProductByBarcodeUseCase,
    GetLowStockProductsUseCase,
    GetFeaturedProductsUseCase,
    UpdateProductUseCase,
    DeleteProductUseCase,
    UpdateStockUseCase,
  ],
  exports: [
    PRODUCT_REPOSITORY,
    GetProductsUseCase,
    GetProductByIdUseCase,
    GetProductByBarcodeUseCase,
    UpdateStockUseCase,
  ],
})
export class ProductModule {}