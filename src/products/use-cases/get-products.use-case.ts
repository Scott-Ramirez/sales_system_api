import { Injectable } from '@nestjs/common';
import { ProductService } from '../services/product.service';
import { SearchProductsDto } from '../dto/product.dto';
import { ProductFilters, PaginationOptions } from '../interfaces/product.interfaces';

@Injectable()
export class GetProductsUseCase {
  constructor(
    private readonly productService: ProductService,
  ) {}

  async execute(searchDto: SearchProductsDto = {}) {
    const filters: ProductFilters = {
      category_id: searchDto.category_id,
      brand: searchDto.brand,
      is_active: searchDto.is_active,
      is_featured: searchDto.is_featured,
      low_stock: searchDto.low_stock,
    };

    const pagination: PaginationOptions = {
      page: searchDto.page || 1,
      limit: searchDto.limit || 20,
    };

    if (searchDto.search) {
      return await this.productService.search(searchDto.search, filters, pagination);
    }

    return await this.productService.findAll(filters, pagination);
  }
}

@Injectable()
export class GetProductByIdUseCase {
  constructor(
    private readonly productService: ProductService,
  ) {}

  async execute(id: number) {
    return await this.productService.findById(id);
  }
}

@Injectable()
export class GetProductByBarcodeUseCase {
  constructor(
    private readonly productService: ProductService,
  ) {}

  async execute(barcode: string) {
    return await this.productService.findByBarcode(barcode);
  }
}

@Injectable()
export class GetLowStockProductsUseCase {
  constructor(
    private readonly productService: ProductService,
  ) {}

  async execute(page?: number, limit?: number) {
    const pagination: PaginationOptions = { page, limit };
    return await this.productService.findLowStock(pagination);
  }
}

@Injectable()
export class GetFeaturedProductsUseCase {
  constructor(
    private readonly productService: ProductService,
  ) {}

  async execute(page?: number, limit?: number) {
    const pagination: PaginationOptions = { page, limit };
    return await this.productService.findFeatured(pagination);
  }
}