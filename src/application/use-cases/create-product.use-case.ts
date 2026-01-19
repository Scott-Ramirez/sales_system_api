import { Injectable } from '@nestjs/common';
import { CreateProductUseCase as ProductCreateUseCase } from '../../products/use-cases/create-product.use-case';
import { CreateProductDto } from '../dtos/product.dto';

@Injectable()
export class CreateProductUseCase {
  constructor(
    private readonly productCreateUseCase: ProductCreateUseCase,
  ) {}

  async execute(createProductDto: CreateProductDto): Promise<any> {
    return await this.productCreateUseCase.execute(createProductDto);
  }
}