import { Injectable, Inject } from '@nestjs/common';
import { CategoryRepository } from '../../domain/repositories/category.repository.interface';
import { Category } from '../../domain/entities/category.entity';
import { CATEGORY_REPOSITORY } from '../../domain/tokens';

@Injectable()
export class GetCategoriesUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY) private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(includeInactive: boolean = false): Promise<Category[]> {
    return await this.categoryRepository.findAll(includeInactive);
  }
}

@Injectable()
export class GetCategoryByIdUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY) private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(id: number): Promise<Category | null> {
    return await this.categoryRepository.findById(id);
  }
}

@Injectable()
export class GetCategoryWithChildrenUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY) private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(id: number): Promise<Category | null> {
    return await this.categoryRepository.findWithChildren(id);
  }
}