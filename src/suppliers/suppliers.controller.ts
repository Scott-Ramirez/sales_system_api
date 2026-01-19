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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '../presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../presentation/guards/roles.guard';
import { Roles } from '../presentation/decorators/roles.decorator';
import { CurrentUser } from '../presentation/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';

// DTOs
import {
  CreateSupplierDto,
  UpdateSupplierDto,
  SupplierFiltersDto,
  SupplierResponseDto,
} from './dto/supplier.dto';

// Use Cases
import { CreateSupplierUseCase, ConflictError as CreateConflictError } from './use-cases/create-supplier.use-case';
import {
  GetSuppliersUseCase,
  GetSupplierByIdUseCase,
  GetSupplierByNameUseCase,
  GetActiveSupplierUseCase,
  GetSupplierStatsUseCase,
} from './use-cases/get-suppliers.use-case';
import {
  UpdateSupplierUseCase,
  DeleteSupplierUseCase,
  ToggleSupplierStatusUseCase,
  NotFoundError as UpdateNotFoundError,
  ConflictError as UpdateConflictError,
} from './use-cases/update-supplier.use-case';

@Controller('suppliers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SuppliersController {
  constructor(
    private readonly createSupplierUseCase: CreateSupplierUseCase,
    private readonly getSuppliersUseCase: GetSuppliersUseCase,
    private readonly getSupplierByIdUseCase: GetSupplierByIdUseCase,
    private readonly getSupplierByNameUseCase: GetSupplierByNameUseCase,
    private readonly getActiveSupplierUseCase: GetActiveSupplierUseCase,
    private readonly getSupplierStatsUseCase: GetSupplierStatsUseCase,
    private readonly updateSupplierUseCase: UpdateSupplierUseCase,
    private readonly deleteSupplierUseCase: DeleteSupplierUseCase,
    private readonly toggleSupplierStatusUseCase: ToggleSupplierStatusUseCase,
  ) {}

  @Get()
  async getSuppliers(@Query() filters: SupplierFiltersDto): Promise<SupplierResponseDto[]> {
    const suppliers = await this.getSuppliersUseCase.execute(filters);
    return suppliers.map(supplier => supplier.toResponse());
  }

  @Get('active')
  async getActiveSuppliers(): Promise<SupplierResponseDto[]> {
    const suppliers = await this.getActiveSupplierUseCase.execute();
    return suppliers.map(supplier => supplier.toResponse());
  }

  @Get('stats')
  @Roles(UserRole.ADMIN)
  async getSupplierStats(): Promise<{
    total: number;
    active: number;
    inactive: number;
  }> {
    return await this.getSupplierStatsUseCase.execute();
  }

  @Get('search/:name')
  async getSupplierByName(@Param('name') name: string): Promise<SupplierResponseDto> {
    const supplier = await this.getSupplierByNameUseCase.execute(name);
    if (!supplier) {
      throw new NotFoundException('Proveedor no encontrado');
    }
    return supplier.toResponse();
  }

  @Get(':id')
  async getSupplierById(@Param('id', ParseIntPipe) id: number): Promise<SupplierResponseDto> {
    const supplier = await this.getSupplierByIdUseCase.execute(id);
    if (!supplier) {
      throw new NotFoundException('Proveedor no encontrado');
    }
    return supplier.toResponse();
  }

  @Post()
  @Roles(UserRole.ADMIN)
  async createSupplier(
    @Body() createSupplierDto: CreateSupplierDto,
    @CurrentUser() currentUser: any,
  ): Promise<SupplierResponseDto> {
    try {
      // Agregar el ID del usuario que está creando
      createSupplierDto.created_by = currentUser.sub;
      
      const supplier = await this.createSupplierUseCase.execute(createSupplierDto);
      return supplier.toResponse();
    } catch (error) {
      if (error instanceof CreateConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  async updateSupplier(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSupplierDto: UpdateSupplierDto,
  ): Promise<SupplierResponseDto> {
    try {
      const supplier = await this.updateSupplierUseCase.execute(id, updateSupplierDto);
      return supplier.toResponse();
    } catch (error) {
      if (error instanceof UpdateNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof UpdateConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Put(':id/toggle-status')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  async toggleSupplierStatus(@Param('id', ParseIntPipe) id: number): Promise<{
    message: string;
    supplier: SupplierResponseDto;
  }> {
    try {
      const supplier = await this.toggleSupplierStatusUseCase.execute(id);
      
      return {
        message: `Proveedor ${supplier.is_active ? 'activado' : 'desactivado'} exitosamente`,
        supplier: supplier.toResponse(),
      };
    } catch (error) {
      if (error instanceof UpdateNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async deleteSupplier(
    @Param('id', ParseIntPipe) id: number,
    @Query('permanent') permanent?: string,
  ): Promise<{ message: string }> {
    try {
      const isPermanent = permanent === 'true';
      await this.deleteSupplierUseCase.execute(id, !isPermanent);
      
      return {
        message: `Proveedor ${isPermanent ? 'eliminado permanentemente' : 'desactivado'} exitosamente`,
      };
    } catch (error) {
      if (error instanceof UpdateNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }
}