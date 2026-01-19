import { Injectable, Inject } from '@nestjs/common';
import { CategoryRepository } from '../../domain/repositories/category.repository.interface';
import { Category } from '../../domain/entities/category.entity';
import { CreateCategoryDto } from '../dtos/category.dto';
import { CATEGORY_REPOSITORY } from '../../domain/tokens';

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

@Injectable()
export class CreateCategoryUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY) private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(createCategoryDto: CreateCategoryDto): Promise<Category> {
    // Verificar si ya existe una categoría con el mismo nombre
    const existingCategory = await this.categoryRepository.findByName(createCategoryDto.name);
    if (existingCategory) {
      throw new ConflictError('Ya existe una categoría con este nombre');
    }

    // Verificar que la categoría padre existe (si se especifica)
    if (createCategoryDto.parent_id) {
      const parentCategory = await this.categoryRepository.findById(createCategoryDto.parent_id);
      if (!parentCategory) {
        throw new ConflictError('La categoría padre no existe');
      }
    }

    const categoryData = Category.create({
      name: createCategoryDto.name,
      description: createCategoryDto.description,
      parent_id: createCategoryDto.parent_id,
      icon: createCategoryDto.icon,
    });

    return await this.categoryRepository.save(categoryData);
  }
}