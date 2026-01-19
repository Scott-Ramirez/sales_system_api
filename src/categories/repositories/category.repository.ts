import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryRepository } from '../../domain/repositories/category.repository.interface';
import { Category } from '../../domain/entities/category.entity';
import { CategoryEntity } from '../../infrastructure/database/category.entity';

@Injectable()
export class TypeOrmCategoryRepository implements CategoryRepository {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categoryEntityRepository: Repository<CategoryEntity>,
  ) {}

  async findAll(includeInactive: boolean = false): Promise<Category[]> {
    const queryBuilder = this.categoryEntityRepository
      .createQueryBuilder('category')
      .leftJoinAndSelect('category.parent', 'parent')
      .leftJoinAndSelect('category.children', 'children');

    if (!includeInactive) {
      queryBuilder.where('category.is_active = :isActive', { isActive: true });
    }

    const entities = await queryBuilder
      .orderBy('category.name', 'ASC')
      .getMany();

    return entities.map(entity => this.toDomain(entity));
  }

  async findById(id: number): Promise<Category | null> {
    const entity = await this.categoryEntityRepository.findOne({
      where: { id },
      relations: ['parent', 'children'],
    });

    return entity ? this.toDomain(entity) : null;
  }

  async findByName(name: string): Promise<Category | null> {
    const entity = await this.categoryEntityRepository.findOne({
      where: { name },
    });

    return entity ? this.toDomain(entity) : null;
  }

  async findByParentId(parent_id: number): Promise<Category[]> {
    const entities = await this.categoryEntityRepository.find({
      where: { parent_id },
      order: { name: 'ASC' },
    });

    return entities.map(entity => this.toDomain(entity));
  }

  async findWithChildren(id: number): Promise<Category | null> {
    const entity = await this.categoryEntityRepository.findOne({
      where: { id },
      relations: ['children'],
    });

    return entity ? this.toDomain(entity) : null;
  }

  async save(category: Omit<Category, 'id' | 'created_at' | 'updated_at'>): Promise<Category> {
    const entity = this.categoryEntityRepository.create({
      name: category.name,
      description: category.description || undefined,
      parent_id: category.parent_id || undefined,
      icon: category.icon || undefined,
      is_active: category.is_active,
    });

    const savedEntity = await this.categoryEntityRepository.save(entity);
    return this.toDomain(savedEntity);
  }

  async update(id: number, categoryData: Partial<Category>): Promise<Category | null> {
    const updateData: any = {};
    
    if (categoryData.name !== undefined) updateData.name = categoryData.name;
    if (categoryData.description !== undefined) updateData.description = categoryData.description;
    if (categoryData.parent_id !== undefined) updateData.parent_id = categoryData.parent_id;
    if (categoryData.icon !== undefined) updateData.icon = categoryData.icon;
    if (categoryData.is_active !== undefined) updateData.is_active = categoryData.is_active;

    const result = await this.categoryEntityRepository.update(id, updateData);
    
    if ((result.affected ?? 0) === 0) {
      return null;
    }

    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.categoryEntityRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async hasProducts(id: number): Promise<boolean> {
    const count = await this.categoryEntityRepository
      .createQueryBuilder('category')
      .innerJoin('products', 'product', 'product.category_id = category.id')
      .where('category.id = :id', { id })
      .getCount();

    return count > 0;
  }

  async hasSubcategories(id: number): Promise<boolean> {
    const count = await this.categoryEntityRepository.count({
      where: { parent_id: id },
    });

    return count > 0;
  }

  private toDomain(entity: CategoryEntity): Category {
    return new Category(
      entity.id,
      entity.name,
      entity.description,
      entity.parent_id,
      entity.icon,
      entity.is_active,
      entity.created_at,
      entity.updated_at,
    );
  }
}