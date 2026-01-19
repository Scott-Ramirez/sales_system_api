import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query,
  ParseIntPipe,
  ConflictException,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { CreateProductUseCase } from '../../application/use-cases/create-product.use-case';
import { 
  GetProductsUseCase, 
  GetProductByIdUseCase, 
  GetProductByBarcodeUseCase, 
  GetLowStockProductsUseCase, 
  GetFeaturedProductsUseCase 
} from '../../application/use-cases/get-products.use-case';
import { 
  UpdateProductUseCase, 
  DeleteProductUseCase, 
  UpdateStockUseCase,
  ConflictError as UpdateConflictError, 
  NotFoundError as UpdateNotFoundError 
} from '../../application/use-cases/update-product.use-case';
import { CreateProductDto, UpdateProductDto, SearchProductsDto } from '../../application/dtos/product.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';

@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductController {
  constructor(
    private readonly createProductUseCase: CreateProductUseCase,
    private readonly getProductsUseCase: GetProductsUseCase,
    private readonly getProductByIdUseCase: GetProductByIdUseCase,
    private readonly getProductByBarcodeUseCase: GetProductByBarcodeUseCase,
    private readonly getLowStockProductsUseCase: GetLowStockProductsUseCase,
    private readonly getFeaturedProductsUseCase: GetFeaturedProductsUseCase,
    private readonly updateProductUseCase: UpdateProductUseCase,
    private readonly deleteProductUseCase: DeleteProductUseCase,
    private readonly updateStockUseCase: UpdateStockUseCase,
  ) {}

  @Get()
  async getProducts(@Query() searchDto: SearchProductsDto) {
    return await this.getProductsUseCase.execute(searchDto);
  }

  @Get('low-stock')
  async getLowStockProducts() {
    return await this.getLowStockProductsUseCase.execute();
  }

  @Get('featured')
  async getFeaturedProducts() {
    return await this.getFeaturedProductsUseCase.execute();
  }

  @Get('barcode/:barcode')
  async getProductByBarcode(@Param('barcode') barcode: string) {
    const product = await this.getProductByBarcodeUseCase.execute(barcode);
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }
    return product;
  }

  @Get(':id')
  async getProductById(@Param('id', ParseIntPipe) id: number) {
    const product = await this.getProductByIdUseCase.execute(id);
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }
    return product;
  }

  @Post()
  @Roles(UserRole.ADMIN)
  async createProduct(@Body() createProductDto: CreateProductDto) {
    try {
      return await this.createProductUseCase.execute(createProductDto);
    } catch (error: any) {
      if (error.message && (error.message.includes('Ya existe') || error.message.includes('no existe'))) {
        if (error.message.includes('Ya existe')) {
          throw new ConflictException(error.message);
        }
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  async updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    try {
      return await this.updateProductUseCase.execute(id, updateProductDto);
    } catch (error) {
      if (error instanceof UpdateConflictError) {
        throw new ConflictException(error.message);
      }
      if (error instanceof UpdateNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

  @Put(':id/stock')
  async updateStock(
    @Param('id', ParseIntPipe) id: number,
    @Body('stock', ParseIntPipe) stock: number,
  ) {
    try {
      return await this.updateStockUseCase.execute(id, stock);
    } catch (error) {
      if (error instanceof UpdateNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async deleteProduct(@Param('id', ParseIntPipe) id: number) {
    try {
      const deleted = await this.deleteProductUseCase.execute(id);
      return { deleted };
    } catch (error) {
      if (error instanceof UpdateNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }
}