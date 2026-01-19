import { Injectable } from '@nestjs/common';
import { 
  GetProductsUseCase as ProductGetUseCase, 
  GetProductByIdUseCase as ProductGetByIdUseCase,
  GetProductByBarcodeUseCase as ProductGetByBarcodeUseCase,
  GetLowStockProductsUseCase as ProductGetLowStockUseCase,
  GetFeaturedProductsUseCase as ProductGetFeaturedUseCase
} from '../../products/use-cases/get-products.use-case';
import { SearchProductsDto } from '../dtos/product.dto';
import { Product } from '../../products/entities/product.entity';

@Injectable()
export class GetProductsUseCase {
  constructor(
    private readonly productGetUseCase: ProductGetUseCase,
  ) {}

  async execute(searchDto: SearchProductsDto = {}): Promise<{ products: Product[]; total: number }> {
    return await this.productGetUseCase.execute(searchDto);
  }
}

@Injectable()
export class GetProductByIdUseCase {
  constructor(
    private readonly productGetByIdUseCase: ProductGetByIdUseCase,
  ) {}

  async execute(id: number): Promise<Product | null> {
    return await this.productGetByIdUseCase.execute(id);
  }
}

@Injectable()
export class GetProductByBarcodeUseCase {
  constructor(
    private readonly productGetByBarcodeUseCase: ProductGetByBarcodeUseCase,
  ) {}

  async execute(barcode: string): Promise<Product | null> {
    return await this.productGetByBarcodeUseCase.execute(barcode);
  }
}

@Injectable()
export class GetLowStockProductsUseCase {
  constructor(
    private readonly productGetLowStockUseCase: ProductGetLowStockUseCase,
  ) {}

  async execute(): Promise<any[]> {
    const result = await this.productGetLowStockUseCase.execute();
    return result.products || [];
  }
}

@Injectable()
export class GetFeaturedProductsUseCase {
  constructor(
    private readonly productGetFeaturedUseCase: ProductGetFeaturedUseCase,
  ) {}

  async execute(): Promise<any[]> {
    const result = await this.productGetFeaturedUseCase.execute();
    return result.products || [];
  }
}