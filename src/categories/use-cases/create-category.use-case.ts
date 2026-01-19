import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryEntity } from '../../infrastructure/database/category.entity';
import { CreateCategoryDto } from '../dto/category.dto';

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

@Injectable()
export class CreateCategoryUseCase {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,
  ) {}

  async execute(createCategoryDto: CreateCategoryDto): Promise<CategoryEntity> {
    // Verificar si ya existe una categoría con el mismo nombre
    const existingCategory = await this.categoryRepository.findOne({
      where: { name: createCategoryDto.name }
    });
    if (existingCategory) {
      throw new ConflictError('Ya existe una categoría con este nombre');
    }

    // Verificar que la categoría padre existe (si se especifica)
    if (createCategoryDto.parent_id) {
      const parentCategory = await this.categoryRepository.findOne({
        where: { id: createCategoryDto.parent_id }
      });
      if (!parentCategory) {
        throw new ConflictError('La categoría padre no existe');
      }
    }

    const category = this.categoryRepository.create({
      name: createCategoryDto.name,
      description: createCategoryDto.description,
      parent_id: createCategoryDto.parent_id,
      icon: createCategoryDto.icon,
    });

    return await this.categoryRepository.save(category);
  }
}