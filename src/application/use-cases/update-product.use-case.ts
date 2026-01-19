import { Injectable, Inject } from '@nestjs/common';
import { ProductRepository } from '../../domain/repositories/product.repository.interface';
import { CategoryRepository } from '../../domain/repositories/category.repository.interface';
import { Product } from '../../domain/entities/product.entity';
import { UpdateProductDto } from '../dtos/product.dto';
import { PRODUCT_REPOSITORY, CATEGORY_REPOSITORY } from '../../domain/tokens';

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
    @Inject(PRODUCT_REPOSITORY) private readonly productRepository: ProductRepository,
    @Inject(CATEGORY_REPOSITORY) private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(id: number, updateProductDto: UpdateProductDto): Promise<Product> {
    const existingProduct = await this.productRepository.findById(id);
    if (!existingProduct) {
      throw new NotFoundError('Producto no encontrado');
    }

    // Verificar categoría si se está cambiando
    if (updateProductDto.category_id && updateProductDto.category_id !== existingProduct.category_id) {
      const category = await this.categoryRepository.findById(updateProductDto.category_id);
      if (!category) {
        throw new NotFoundError('La categoría no existe');
      }
    }

    // Verificar códigos únicos si se están cambiando
    const isChangingBarcode = updateProductDto.barcode && updateProductDto.barcode !== existingProduct.barcode;
    const isChangingSku = updateProductDto.sku && updateProductDto.sku !== existingProduct.sku;
    
    if (isChangingBarcode || isChangingSku) {
      const codeExists = await this.productRepository.exists(
        isChangingBarcode ? updateProductDto.barcode : undefined,
        isChangingSku ? updateProductDto.sku : undefined,
        id, // Excluir el producto actual
      );
      if (codeExists) {
        throw new ConflictError('Ya existe un producto con este código de barras o SKU');
      }
    }

    // Verificar nombre único si se está cambiando
    if (updateProductDto.name && updateProductDto.name !== existingProduct.name) {
      const nameExists = await this.productRepository.findByName(updateProductDto.name);
      if (nameExists && nameExists.id !== id) {
        throw new ConflictError('Ya existe un producto con este nombre');
      }
    }

    const updatedProduct = await this.productRepository.update(id, updateProductDto);
    if (!updatedProduct) {
      throw new NotFoundError('Error al actualizar el producto');
    }

    return updatedProduct;
  }
}

@Injectable()
export class DeleteProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly productRepository: ProductRepository,
  ) {}

  async execute(id: number): Promise<boolean> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundError('Producto no encontrado');
    }

    // En lugar de eliminar físicamente, desactivar el producto
    const deactivated = await this.productRepository.update(id, { is_active: false });
    return !!deactivated;
  }
}

@Injectable()
export class UpdateStockUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly productRepository: ProductRepository,
  ) {}

  async execute(id: number, newStock: number): Promise<Product> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundError('Producto no encontrado');
    }

    const updatedProduct = await this.productRepository.updateStock(id, newStock);
    if (!updatedProduct) {
      throw new NotFoundError('Error al actualizar el stock');
    }

    return updatedProduct;
  }
}