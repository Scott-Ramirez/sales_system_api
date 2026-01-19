import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryEntity } from '../../infrastructure/database/category.entity';

@Injectable()
export class GetCategoriesUseCase {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,
  ) {}

  async execute(includeInactive: boolean = false): Promise<CategoryEntity[]> {
    const queryBuilder = this.categoryRepository.createQueryBuilder('category');
    
    if (!includeInactive) {
      queryBuilder.where('category.is_active = :is_active', { is_active: true });
    }
    
    return await queryBuilder.getMany();
  }
}

@Injectable()
export class GetCategoryByIdUseCase {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,
  ) {}

  async execute(id: number): Promise<CategoryEntity | null> {
    return await this.categoryRepository.findOne({
      where: { id }
    });
  }
}

@Injectable()
export class GetCategoryWithChildrenUseCase {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,
  ) {}

  async execute(id: number): Promise<CategoryEntity | null> {
    return await this.categoryRepository.findOne({
      where: { id },
      relations: ['children']
    });
  }
}