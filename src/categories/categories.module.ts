import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entity
import { CategoryEntity } from '../infrastructure/database/category.entity';

// Application
import { CreateCategoryUseCase } from './use-cases/create-category.use-case';
import { GetCategoriesUseCase, GetCategoryByIdUseCase, GetCategoryWithChildrenUseCase } from './use-cases/get-categories.use-case';
import { UpdateCategoryUseCase, DeleteCategoryUseCase } from './use-cases/update-category.use-case';

// Presentation
import { CategoriesController } from './categories.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([CategoryEntity]),
  ],
  controllers: [CategoriesController],
  providers: [
    // Use cases
    CreateCategoryUseCase,
    GetCategoriesUseCase,
    GetCategoryByIdUseCase,
    GetCategoryWithChildrenUseCase,
    UpdateCategoryUseCase,
    DeleteCategoryUseCase,
  ],
  exports: [
    GetCategoriesUseCase,
    GetCategoryByIdUseCase,
  ],
})
export class CategoriesModule {}