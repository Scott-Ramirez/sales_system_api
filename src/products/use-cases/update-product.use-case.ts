import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryEntity } from '../../infrastructure/database/category.entity';
import { ProductService } from '../services/product.service';
import { UpdateProductDto } from '../dto/product.dto';
import { ProductUpdateData, StockUpdateData } from '../interfaces/product.interfaces';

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
export class UpdateProductUseCase {
  constructor(
    private readonly productService: ProductService,
    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,
  ) {}

  async execute(id: number, updateProductDto: UpdateProductDto) {
    const existingProduct = await this.productService.findById(id);
    if (!existingProduct) {
      throw new NotFoundError('Producto no encontrado');
    }

    // Verificar categoría si se está cambiando
    if (updateProductDto.category_id && updateProductDto.category_id !== existingProduct.category_id) {
      const category = await this.categoryRepository.findOne({
        where: { id: updateProductDto.category_id }
      });
      if (!category) {
        throw new NotFoundError('La categoría no existe');
      }
    }

    // Verificar barcode único si se está cambiando
    if (updateProductDto.barcode && updateProductDto.barcode !== existingProduct.barcode) {
      const existingBarcode = await this.productService.findByBarcode(updateProductDto.barcode);
      if (existingBarcode && existingBarcode.id !== id) {
        throw new ConflictError('Ya existe un producto con este código de barras');
      }
    }

    // Crear los datos de actualización
    const updateData: ProductUpdateData = { ...updateProductDto };

    return await this.productService.update(id, updateData);
  }
}

@Injectable()
export class DeleteProductUseCase {
  constructor(
    private readonly productService: ProductService,
  ) {}

  async execute(id: number): Promise<boolean> {
    const product = await this.productService.findById(id);
    if (!product) {
      throw new NotFoundError('Producto no encontrado');
    }

    // En lugar de eliminar físicamente, desactivar el producto
    return await this.productService.delete(id);
  }
}

@Injectable()
export class UpdateStockUseCase {
  constructor(
    private readonly productService: ProductService,
  ) {}

  async execute(id: number, newStock: number, reason?: string) {
    const product = await this.productService.findById(id);
    if (!product) {
      throw new NotFoundError('Producto no encontrado');
    }

    const stockData: StockUpdateData = { stock: newStock, reason };
    return await this.productService.updateStock(id, stockData);
  }
}