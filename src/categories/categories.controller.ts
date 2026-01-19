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
  ApiBody 
} from '@nestjs/swagger';
import { CreateCategoryUseCase } from './use-cases/create-category.use-case';
import { GetCategoriesUseCase, GetCategoryByIdUseCase, GetCategoryWithChildrenUseCase } from './use-cases/get-categories.use-case';
import { UpdateCategoryUseCase, DeleteCategoryUseCase, ConflictError, NotFoundError } from './use-cases/update-category.use-case';
import { CreateCategoryDto, UpdateCategoryDto } from '../application/dtos/category.dto';
import { JwtAuthGuard } from '../presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../presentation/guards/roles.guard';
import { Roles } from '../presentation/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('Categories')
@Controller('categories')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class CategoriesController {
  constructor(
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly getCategoriesUseCase: GetCategoriesUseCase,
    private readonly getCategoryByIdUseCase: GetCategoryByIdUseCase,
    private readonly getCategoryWithChildrenUseCase: GetCategoryWithChildrenUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
    private readonly deleteCategoryUseCase: DeleteCategoryUseCase,
  ) {}

  @Get()
  async getCategories(@Query('includeInactive') includeInactive?: string) {
    const include = includeInactive === 'true';
    return await this.getCategoriesUseCase.execute(include);
  }

  @Get(':id')
  async getCategoryById(@Param('id', ParseIntPipe) id: number) {
    const category = await this.getCategoryByIdUseCase.execute(id);
    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }
    return category;
  }

  @Get(':id/with-children')
  async getCategoryWithChildren(@Param('id', ParseIntPipe) id: number) {
    const category = await this.getCategoryWithChildrenUseCase.execute(id);
    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }
    return category;
  }

  @Post()
  @Roles(UserRole.ADMIN)
  async createCategory(@Body() createCategoryDto: CreateCategoryDto) {
    try {
      return await this.createCategoryUseCase.execute(createCategoryDto);
    } catch (error) {
      if (error instanceof ConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  async updateCategory(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    try {
      return await this.updateCategoryUseCase.execute(id, updateCategoryDto);
    } catch (error) {
      if (error instanceof ConflictError) {
        throw new ConflictException(error.message);
      }
      if (error instanceof NotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async deleteCategory(@Param('id', ParseIntPipe) id: number) {
    try {
      const deleted = await this.deleteCategoryUseCase.execute(id);
      return { deleted };
    } catch (error) {
      if (error instanceof ConflictError) {
        throw new ConflictException(error.message);
      }
      if (error instanceof NotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }
}