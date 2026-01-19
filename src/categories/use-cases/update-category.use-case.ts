import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryEntity } from '../../infrastructure/database/category.entity';
import { UpdateCategoryDto } from '../dto/category.dto';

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
    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,
  ) {}

  async execute(id: number, updateCategoryDto: UpdateCategoryDto): Promise<CategoryEntity> {
    const existingCategory = await this.categoryRepository.findOne({
      where: { id }
    });
    if (!existingCategory) {
      throw new NotFoundError('Categoría no encontrada');
    }

    // Verificar nombre duplicado (si se está cambiando)
    if (updateCategoryDto.name && updateCategoryDto.name !== existingCategory.name) {
      const nameExists = await this.categoryRepository.findOne({
        where: { name: updateCategoryDto.name }
      });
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
        const parentCategory = await this.categoryRepository.findOne({
          where: { id: updateCategoryDto.parent_id }
        });
        if (!parentCategory) {
          throw new ConflictError('La categoría padre no existe');
        }
      }
    }

    // Actualizar la categoría
    await this.categoryRepository.update(id, updateCategoryDto);
    
    // Obtener la categoría actualizada
    const updatedCategory = await this.categoryRepository.findOne({
      where: { id }
    });
    
    if (!updatedCategory) {
      throw new NotFoundError('Error al actualizar la categoría');
    }

    return updatedCategory;
  }
}

@Injectable()
export class DeleteCategoryUseCase {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,
  ) {}

  async execute(id: number): Promise<boolean> {
    const category = await this.categoryRepository.findOne({
      where: { id }
    });
    if (!category) {
      throw new NotFoundError('Categoría no encontrada');
    }

    // Verificar si tiene productos asociados
    const productCount = await this.categoryRepository.createQueryBuilder('category')
      .leftJoin('products', 'product', 'product.category_id = category.id')
      .where('category.id = :id', { id })
      .getCount();
    if (productCount > 0) {
      throw new ConflictError('No se puede eliminar una categoría que tiene productos asociados');
    }

    // Verificar si tiene subcategorías
    const subcategoryCount = await this.categoryRepository.count({
      where: { parent_id: id }
    });
    if (subcategoryCount > 0) {
      throw new ConflictError('No se puede eliminar una categoría que tiene subcategorías');
    }

    const result = await this.categoryRepository.delete(id);
    return result.affected ? result.affected > 0 : false;
  }
}