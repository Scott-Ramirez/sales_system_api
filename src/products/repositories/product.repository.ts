import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, SelectQueryBuilder } from 'typeorm';
import { ProductRepository, ProductFilters } from '../../domain/repositories/product.repository.interface';
import { Product } from '../../domain/entities/product.entity';
import { ProductEntity } from '../../infrastructure/database/product.entity';

@Injectable()
export class TypeOrmProductRepository implements ProductRepository {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productEntityRepository: Repository<ProductEntity>,
  ) {}

  async findAll(filters: ProductFilters = {}): Promise<{ products: Product[]; total: number }> {
    const queryBuilder = this.createFilteredQuery(filters);
    
    const [entities, total] = await queryBuilder.getManyAndCount();
    const products = entities.map(entity => this.toDomain(entity));

    return { products, total };
  }

  async findById(id: number): Promise<Product | null> {
    const entity = await this.productEntityRepository.findOne({
      where: { id },
      relations: ['category', 'images'],
    });

    return entity ? this.toDomain(entity) : null;
  }

  async findByBarcode(barcode: string): Promise<Product | null> {
    const entity = await this.productEntityRepository.findOne({
      where: { barcode },
      relations: ['category'],
    });

    return entity ? this.toDomain(entity) : null;
  }

  async findBySku(sku: string): Promise<Product | null> {
    const entity = await this.productEntityRepository.findOne({
      where: { sku },
      relations: ['category'],
    });

    return entity ? this.toDomain(entity) : null;
  }

  async findByName(name: string): Promise<Product | null> {
    const entity = await this.productEntityRepository.findOne({
      where: { name },
    });

    return entity ? this.toDomain(entity) : null;
  }

  async findByCategoryId(category_id: number): Promise<Product[]> {
    const entities = await this.productEntityRepository.find({
      where: { category_id, is_active: true },
      order: { name: 'ASC' },
    });

    return entities.map(entity => this.toDomain(entity));
  }

  async findLowStock(): Promise<Product[]> {
    const entities = await this.productEntityRepository
      .createQueryBuilder('product')
      .where('product.stock <= product.min_stock')
      .andWhere('product.is_active = :isActive', { isActive: true })
      .orderBy('product.stock', 'ASC')
      .getMany();

    return entities.map(entity => this.toDomain(entity));
  }

  async findOutOfStock(): Promise<Product[]> {
    const entities = await this.productEntityRepository.find({
      where: { stock: 0, is_active: true },
      order: { name: 'ASC' },
    });

    return entities.map(entity => this.toDomain(entity));
  }

  async findFeatured(): Promise<Product[]> {
    const entities = await this.productEntityRepository.find({
      where: { is_featured: true, is_active: true },
      order: { name: 'ASC' },
    });

    return entities.map(entity => this.toDomain(entity));
  }

  async search(query: string, filters: ProductFilters = {}): Promise<{ products: Product[]; total: number }> {
    const queryBuilder = this.createFilteredQuery(filters);

    // Búsqueda por texto en múltiples campos
    queryBuilder.andWhere(
      '(product.name LIKE :query OR product.description LIKE :query OR product.barcode LIKE :query OR product.sku LIKE :query OR product.brand LIKE :query OR product.model LIKE :query)',
      { query: `%${query}%` }
    );

    const [entities, total] = await queryBuilder.getManyAndCount();
    const products = entities.map(entity => this.toDomain(entity));

    return { products, total };
  }

  async save(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product> {
    const entity = this.productEntityRepository.create({
      name: product.name,
      description: product.description || undefined,
      barcode: product.barcode || undefined,
      sku: product.sku || undefined,
      category_id: product.category_id,
      cost_price: product.cost_price,
      sale_price: product.sale_price,
      stock: product.stock,
      min_stock: product.min_stock,
      max_stock: product.max_stock || undefined,
      unit: product.unit,
      brand: product.brand || undefined,
      model: product.model || undefined,
      color: product.color || undefined,
      size: product.size || undefined,
      weight: product.weight || undefined,
      is_active: product.is_active,
      is_featured: product.is_featured,
      tags: product.tags,
    });

    const savedEntity = await this.productEntityRepository.save(entity);
    return this.toDomain(savedEntity);
  }

  async update(id: number, productData: Partial<Product>): Promise<Product | null> {
    const updateData: any = {};
    
    Object.keys(productData).forEach(key => {
      if (productData[key] !== undefined) {
        updateData[key] = productData[key];
      }
    });

    const result = await this.productEntityRepository.update(id, updateData);
    
    if ((result.affected ?? 0) === 0) {
      return null;
    }

    return this.findById(id);
  }

  async updateStock(id: number, newStock: number): Promise<Product | null> {
    const result = await this.productEntityRepository.update(id, { stock: newStock });
    
    if ((result.affected ?? 0) === 0) {
      return null;
    }

    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.productEntityRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async exists(barcode?: string, sku?: string, excludeId?: number): Promise<boolean> {
    const queryBuilder = this.productEntityRepository.createQueryBuilder('product');
    
    const conditions: string[] = [];
    if (barcode) conditions.push('product.barcode = :barcode');
    if (sku) conditions.push('product.sku = :sku');
    
    if (conditions.length === 0) return false;

    queryBuilder.where(`(${conditions.join(' OR ')})`, { barcode, sku });
    
    if (excludeId) {
      queryBuilder.andWhere('product.id != :excludeId', { excludeId });
    }

    const count = await queryBuilder.getCount();
    return count > 0;
  }

  private createFilteredQuery(filters: ProductFilters): SelectQueryBuilder<ProductEntity> {
    const queryBuilder = this.productEntityRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.images', 'images');

    // Filtros
    if (filters.category_id) {
      queryBuilder.andWhere('product.category_id = :categoryId', { categoryId: filters.category_id });
    }

    if (filters.brand) {
      queryBuilder.andWhere('product.brand = :brand', { brand: filters.brand });
    }

    if (filters.is_active !== undefined) {
      queryBuilder.andWhere('product.is_active = :isActive', { isActive: filters.is_active });
    }

    if (filters.is_featured) {
      queryBuilder.andWhere('product.is_featured = :isFeatured', { isFeatured: filters.is_featured });
    }

    if (filters.low_stock) {
      queryBuilder.andWhere('product.stock <= product.min_stock');
    }

    // Ordenamiento
    queryBuilder.orderBy('product.name', 'ASC');

    // Paginación
    if (filters.page && filters.limit) {
      const skip = (filters.page - 1) * filters.limit;
      queryBuilder.skip(skip).take(filters.limit);
    }

    return queryBuilder;
  }

  private toDomain(entity: ProductEntity): Product {
    return new Product(
      entity.id,
      entity.name,
      entity.description,
      entity.barcode,
      entity.sku,
      entity.category_id,
      entity.cost_price,
      entity.sale_price,
      entity.stock,
      entity.min_stock,
      entity.max_stock,
      entity.unit,
      entity.brand,
      entity.model,
      entity.color,
      entity.size,
      entity.weight,
      entity.is_active,
      entity.is_featured,
      entity.tags,
      entity.created_at,
      entity.updated_at,
    );
  }
}