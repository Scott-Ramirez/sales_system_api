import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Infrastructure
import { CategoryEntity } from '../infrastructure/database/category.entity';
import { TypeOrmCategoryRepository } from '../infrastructure/repositories/category.repository';

// Application
import { CreateCategoryUseCase } from '../application/use-cases/create-category.use-case';
import { GetCategoriesUseCase, GetCategoryByIdUseCase, GetCategoryWithChildrenUseCase } from '../application/use-cases/get-categories.use-case';
import { UpdateCategoryUseCase, DeleteCategoryUseCase } from '../application/use-cases/update-category.use-case';

// Presentation
import { CategoryController } from '../presentation/controllers/category.controller';

// Domain
import { CATEGORY_REPOSITORY } from '../domain/tokens';

@Module({
  imports: [
    TypeOrmModule.forFeature([CategoryEntity]),
  ],
  controllers: [CategoryController],
  providers: [
    // Repository
    {
      provide: CATEGORY_REPOSITORY,
      useClass: TypeOrmCategoryRepository,
    },
    
    // Use cases
    CreateCategoryUseCase,
    GetCategoriesUseCase,
    GetCategoryByIdUseCase,
    GetCategoryWithChildrenUseCase,
    UpdateCategoryUseCase,
    DeleteCategoryUseCase,
  ],
  exports: [
    CATEGORY_REPOSITORY,
    GetCategoriesUseCase,
    GetCategoryByIdUseCase,
  ],
})
export class CategoryModule {}