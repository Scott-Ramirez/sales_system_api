import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities
import { ProductEntity } from '../infrastructure/database/product.entity';
import { CategoryEntity } from '../infrastructure/database/category.entity';

// Services
import { ProductService } from './services/product.service';

// Use Cases
import { CreateProductUseCase } from './use-cases/create-product.use-case';
import { 
  GetProductsUseCase, 
  GetProductByIdUseCase, 
  GetProductByBarcodeUseCase, 
  GetLowStockProductsUseCase, 
  GetFeaturedProductsUseCase 
} from './use-cases/get-products.use-case';
import { 
  UpdateProductUseCase, 
  DeleteProductUseCase, 
  UpdateStockUseCase 
} from './use-cases/update-product.use-case';

// Presentation
import { ProductsController } from './products.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProductEntity, CategoryEntity]),
  ],
  controllers: [ProductsController],
  providers: [
    // Services
    ProductService,
    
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
    ProductService,
    GetProductsUseCase,
    GetProductByIdUseCase,
    GetProductByBarcodeUseCase,
    UpdateStockUseCase,
  ],
})
export class ProductsModule {}