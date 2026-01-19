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
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBearerAuth, 
  ApiParam,
  ApiQuery,
  ApiBody 
} from '@nestjs/swagger';
import { CreateProductUseCase, ConflictError as CreateConflictError, NotFoundError as CreateNotFoundError } from './use-cases/create-product.use-case';
import { 
  GetProductsUseCase, 
  GetProductByIdUseCase, 
  GetProductByBarcodeUseCase, 
  GetLowStockProductsUseCase, 
  GetFeaturedProductsUseCase 
} from './use-cases/get-products.use-case';
import { 
  UpdateProductUseCase, 
  DeleteProductUseCase, 
  UpdateStockUseCase,
  ConflictError as UpdateConflictError, 
  NotFoundError as UpdateNotFoundError 
} from './use-cases/update-product.use-case';
import { CreateProductDto, UpdateProductDto, SearchProductsDto } from '../application/dtos/product.dto';
import { JwtAuthGuard } from '../presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../presentation/guards/roles.guard';
import { Roles } from '../presentation/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('Products')
@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class ProductsController {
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
  @ApiOperation({ 
    summary: 'Obtener productos', 
    description: 'Obtiene una lista de productos con filtros opcionales' 
  })
  @ApiQuery({ 
    name: 'search', 
    description: 'Término de búsqueda', 
    required: false 
  })
  @ApiQuery({ 
    name: 'category_id', 
    description: 'ID de categoría para filtrar', 
    required: false 
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Lista de productos obtenida exitosamente'
  })
  async getProducts(@Query() searchDto: SearchProductsDto) {
    return await this.getProductsUseCase.execute(searchDto);
  }

  @Get('low-stock')
  @ApiOperation({ 
    summary: 'Productos con stock bajo', 
    description: 'Obtiene productos que tienen stock por debajo del mínimo' 
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Lista de productos con stock bajo'
  })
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
  @ApiOperation({ 
    summary: 'Crear producto', 
    description: 'Crea un nuevo producto en el inventario (Solo administradores)' 
  })
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Producto creado exitosamente'
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Producto duplicado (SKU o código de barras ya existe)'
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Categoría no encontrada'
  })
  async createProduct(@Body() createProductDto: CreateProductDto) {
    try {
      return await this.createProductUseCase.execute(createProductDto);
    } catch (error) {
      if (error instanceof CreateConflictError || error instanceof CreateNotFoundError) {
        if (error instanceof CreateConflictError) {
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