import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, LessThanOrEqual } from 'typeorm';
import { ProductEntity } from '../../infrastructure/database/product.entity';
import { 
  ProductFilters, 
  PaginationOptions, 
  ProductWithPagination,
  StockUpdateData,
  ProductCreateData,
  ProductUpdateData
} from '../interfaces/product.interfaces';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productRepository: Repository<ProductEntity>,
  ) {}

  // Search products with text query and filters
  async search(searchTerm: string, filters?: ProductFilters, pagination?: PaginationOptions): Promise<ProductWithPagination> {
    const queryBuilder = this.productRepository.createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.images', 'images');

    // Search in name, description, brand, model, sku, barcode
    queryBuilder.where(
      '(product.name LIKE :search OR product.description LIKE :search OR product.brand LIKE :search OR product.model LIKE :search OR product.sku LIKE :search OR product.barcode LIKE :search)',
      { search: `%${searchTerm}%` }
    );

    // Apply filters
    this.applyFilters(queryBuilder, filters);

    // Apply pagination
    const page = pagination?.page || 1;
    const limit = pagination?.limit || 20;
    queryBuilder.skip((page - 1) * limit).take(limit);

    queryBuilder.orderBy('product.name', 'ASC');

    const [products, total] = await queryBuilder.getManyAndCount();
    return { products, total };
  }

  // Find all products with filters
  async findAll(filters?: ProductFilters, pagination?: PaginationOptions): Promise<ProductWithPagination> {
    const queryBuilder = this.productRepository.createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.images', 'images');

    // Apply filters
    this.applyFilters(queryBuilder, filters);

    // Apply pagination
    const page = pagination?.page || 1;
    const limit = pagination?.limit || 20;
    queryBuilder.skip((page - 1) * limit).take(limit);

    queryBuilder.orderBy('product.name', 'ASC');

    const [products, total] = await queryBuilder.getManyAndCount();
    return { products, total };
  }

  // Find product by ID
  async findById(id: number): Promise<ProductEntity | null> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['category', 'images']
    });
    return product || null;
  }

  // Find product by barcode
  async findByBarcode(barcode: string): Promise<ProductEntity | null> {
    const product = await this.productRepository.findOne({
      where: { barcode },
      relations: ['category', 'images']
    });
    return product || null;
  }

  // Find low stock products
  async findLowStock(pagination?: PaginationOptions): Promise<ProductWithPagination> {
    const queryBuilder = this.productRepository.createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .where('product.stock <= product.min_stock')
      .andWhere('product.is_active = :is_active', { is_active: true });

    // Apply pagination
    const page = pagination?.page || 1;
    const limit = pagination?.limit || 20;
    queryBuilder.skip((page - 1) * limit).take(limit);

    queryBuilder.orderBy('product.stock', 'ASC');

    const [products, total] = await queryBuilder.getManyAndCount();
    return { products, total };
  }

  // Find featured products
  async findFeatured(pagination?: PaginationOptions): Promise<ProductWithPagination> {
    const queryBuilder = this.productRepository.createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.is_featured = :is_featured', { is_featured: true })
      .andWhere('product.is_active = :is_active', { is_active: true });

    // Apply pagination
    const page = pagination?.page || 1;
    const limit = pagination?.limit || 20;
    queryBuilder.skip((page - 1) * limit).take(limit);

    queryBuilder.orderBy('product.name', 'ASC');

    const [products, total] = await queryBuilder.getManyAndCount();
    return { products, total };
  }

  // Create new product
  async create(data: ProductCreateData): Promise<any> {
    const basicData = {
      name: data.name,
      description: data.description,
      barcode: data.barcode,
      sku: data.sku,
      category_id: data.category_id,
      cost_price: data.cost_price,
      sale_price: data.sale_price,
      brand: data.brand,
      model: data.model,
      unit: data.unit,
      stock: data.stock || 0,
      min_stock: data.min_stock || 5,
      max_stock: data.max_stock,
      weight: data.weight,
      is_active: data.is_active !== undefined ? data.is_active : true,
      is_featured: data.is_featured || false
    };
    
    const productEntity = this.productRepository.create(basicData as any);
    return await this.productRepository.save(productEntity);
  }

  // Update product
  async update(id: number, data: ProductUpdateData): Promise<ProductEntity | null> {
    const updateData: any = { ...data };
    await this.productRepository.update(id, updateData);
    return await this.findById(id);
  }

  // Update stock
  async updateStock(id: number, data: StockUpdateData): Promise<ProductEntity | null> {
    await this.productRepository.update(id, { stock: data.stock });
    return await this.findById(id);
  }

  // Soft delete product (deactivate)
  async delete(id: number): Promise<boolean> {
    const result = await this.productRepository.update(id, { is_active: false });
    return (result.affected || 0) > 0;
  }

  // Hard delete product
  async remove(id: number): Promise<boolean> {
    const result = await this.productRepository.delete(id);
    return (result.affected || 0) > 0;
  }

  // Private helper method to apply filters
  private applyFilters(queryBuilder: any, filters?: ProductFilters) {
    if (filters?.category_id) {
      queryBuilder.andWhere('product.category_id = :category_id', { category_id: filters.category_id });
    }

    if (filters?.brand) {
      queryBuilder.andWhere('product.brand LIKE :brand', { brand: `%${filters.brand}%` });
    }

    if (filters?.is_active !== undefined) {
      queryBuilder.andWhere('product.is_active = :is_active', { is_active: filters.is_active });
    }

    if (filters?.is_featured !== undefined) {
      queryBuilder.andWhere('product.is_featured = :is_featured', { is_featured: filters.is_featured });
    }

    if (filters?.low_stock) {
      queryBuilder.andWhere('product.stock <= product.min_stock');
    }
  }
}