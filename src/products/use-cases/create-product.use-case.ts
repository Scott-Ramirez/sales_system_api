import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryEntity } from '../../infrastructure/database/category.entity';
import { ProductService } from '../services/product.service';
import { CreateProductDto } from '../dto/product.dto';
import { ProductCreateData } from '../interfaces/product.interfaces';

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

@Injectable()
export class CreateProductUseCase {
  constructor(
    private readonly productService: ProductService,
    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,
  ) {}

  async execute(createProductDto: CreateProductDto) {
    // Verificar que la categoría existe
    const category = await this.categoryRepository.findOne({
      where: { id: createProductDto.category_id }
    });
    if (!category) {
      throw new NotFoundError('La categoría no existe');
    }

    // Verificar códigos únicos si se proporcionan
    if (createProductDto.barcode) {
      const existingBarcode = await this.productService.findByBarcode(createProductDto.barcode);
      if (existingBarcode) {
        throw new ConflictError('Ya existe un producto con este código de barras');
      }
    }

    // Crear los datos del producto
    const productData: ProductCreateData = {
      name: createProductDto.name,
      description: createProductDto.description,
      barcode: createProductDto.barcode,
      sku: createProductDto.sku,
      category_id: createProductDto.category_id,
      cost_price: createProductDto.cost_price,
      sale_price: createProductDto.sale_price,
      stock: createProductDto.stock,
      min_stock: createProductDto.min_stock,
      max_stock: createProductDto.max_stock,
      unit: createProductDto.unit,
      brand: createProductDto.brand,
      model: createProductDto.model,
      color: createProductDto.color,
      size: createProductDto.size,
      weight: createProductDto.weight,
      is_active: true,
      is_featured: false, // Default value
    };

    return await this.productService.create(productData);
  }
}