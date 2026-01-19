import { Injectable, Inject } from '@nestjs/common';
import { CategoryRepository } from '../../domain/repositories/category.repository.interface';
import { Category } from '../../domain/entities/category.entity';
import { UpdateCategoryDto } from '../dtos/category.dto';
import { CATEGORY_REPOSITORY } from '../../domain/tokens';

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

@Injectable()
export class UpdateCategoryUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY) private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(id: number, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const existingCategory = await this.categoryRepository.findById(id);
    if (!existingCategory) {
      throw new NotFoundError('Categoría no encontrada');
    }

    // Verificar nombre duplicado (si se está cambiando)
    if (updateCategoryDto.name && updateCategoryDto.name !== existingCategory.name) {
      const nameExists = await this.categoryRepository.findByName(updateCategoryDto.name);
      if (nameExists) {
        throw new ConflictError('Ya existe una categoría con este nombre');
      }
    }

    // Verificar categoría padre (si se está cambiando)
    if (updateCategoryDto.parent_id !== undefined && updateCategoryDto.parent_id !== existingCategory.parent_id) {
      if (updateCategoryDto.parent_id === id) {
        throw new ConflictError('Una categoría no puede ser padre de sí misma');
      }
      
      if (updateCategoryDto.parent_id) {
        const parentCategory = await this.categoryRepository.findById(updateCategoryDto.parent_id);
        if (!parentCategory) {
          throw new ConflictError('La categoría padre no existe');
        }
      }
    }

    const updatedCategory = await this.categoryRepository.update(id, updateCategoryDto);
    if (!updatedCategory) {
      throw new NotFoundError('Error al actualizar la categoría');
    }

    return updatedCategory;
  }
}

@Injectable()
export class DeleteCategoryUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY) private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(id: number): Promise<boolean> {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundError('Categoría no encontrada');
    }

    // Verificar si tiene productos asociados
    const hasProducts = await this.categoryRepository.hasProducts(id);
    if (hasProducts) {
      throw new ConflictError('No se puede eliminar una categoría que tiene productos asociados');
    }

    // Verificar si tiene subcategorías
    const hasSubcategories = await this.categoryRepository.hasSubcategories(id);
    if (hasSubcategories) {
      throw new ConflictError('No se puede eliminar una categoría que tiene subcategorías');
    }

    return await this.categoryRepository.delete(id);
  }
}