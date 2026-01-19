import { Controller, Post, Get, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../presentation/guards/roles.guard';
import { Roles } from '../../presentation/decorators/roles.decorator';
import { UserRole } from '../../infrastructure/database/user.entity';

// DTOs
import {
  CreateInventoryMovementDto,
  AdjustInventoryDto,
  GetInventoryMovementsDto,
  GetProductMovementHistoryDto,
  GetInventoryStatsDto,
  GetLowStockAlertsDto,
  GetStockMovementTrendDto,
} from '../dtos/inventory-movement.dto';

// Use Cases
import { CreateInventoryMovementUseCase } from '../../application/use-cases/inventory/create-inventory-movement.use-case';
import { AdjustInventoryUseCase } from '../../application/use-cases/inventory/adjust-inventory.use-case';
import { GetInventoryMovementsUseCase } from '../../application/use-cases/inventory/get-inventory-movements.use-case';
import { GetProductMovementHistoryUseCase } from '../../application/use-cases/inventory/get-product-movement-history.use-case';
import { GetInventoryStatsUseCase } from '../../application/use-cases/inventory/get-inventory-stats.use-case';
import { GetLowStockAlertsUseCase } from '../../application/use-cases/inventory/get-low-stock-alerts.use-case';
import { GetExpiredProductsUseCase } from '../../application/use-cases/inventory/get-expired-products.use-case';
import { GetCurrentStockUseCase } from '../../application/use-cases/inventory/get-current-stock.use-case';
import { GetStockMovementTrendUseCase } from '../../application/use-cases/inventory/get-stock-movement-trend.use-case';

@Controller('inventory')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class InventoryController {
  constructor(
    private readonly createInventoryMovementUseCase: CreateInventoryMovementUseCase,
    private readonly adjustInventoryUseCase: AdjustInventoryUseCase,
    private readonly getInventoryMovementsUseCase: GetInventoryMovementsUseCase,
    private readonly getProductMovementHistoryUseCase: GetProductMovementHistoryUseCase,
    private readonly getInventoryStatsUseCase: GetInventoryStatsUseCase,
    private readonly getLowStockAlertsUseCase: GetLowStockAlertsUseCase,
    private readonly getExpiredProductsUseCase: GetExpiredProductsUseCase,
    private readonly getCurrentStockUseCase: GetCurrentStockUseCase,
    private readonly getStockMovementTrendUseCase: GetStockMovementTrendUseCase,
  ) {}

  @Post('movements')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async createMovement(@Body() dto: CreateInventoryMovementDto, @Request() req) {
    try {
      const result = await this.createInventoryMovementUseCase.execute({
        ...dto,
        userId: req.user.id,
        expirationDate: dto.expirationDate ? new Date(dto.expirationDate) : undefined,
      });
      return {
        success: true,
        message: 'Movimiento de inventario registrado exitosamente',
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Put('products/:productId/adjust')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async adjustInventory(
    @Param('productId') productId: number,
    @Body() dto: AdjustInventoryDto,
    @Request() req,
  ) {
    try {
      const result = await this.adjustInventoryUseCase.execute({
        productId,
        newQuantity: dto.newQuantity,
        reason: dto.reason,
        notes: dto.notes,
        userId: req.user.id,
      });
      return {
        success: true,
        message: 'Inventario ajustado exitosamente',
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Get('movements')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async getMovements(@Query() query: GetInventoryMovementsDto) {
    try {
      const filters = {
        productId: query.productId,
        type: query.type,
        reason: query.reason,
        userId: query.userId,
        location: query.location,
        startDate: query.startDate ? new Date(query.startDate) : undefined,
        endDate: query.endDate ? new Date(query.endDate) : undefined,
        referenceId: query.referenceId,
        referenceType: query.referenceType,
        batchNumber: query.batchNumber,
      };

      const pagination = {
        page: query.page || 1,
        limit: query.limit || 10,
        sortBy: query.sortBy,
        sortOrder: query.sortOrder,
      };

      const result = await this.getInventoryMovementsUseCase.execute(filters, pagination);
      return {
        success: true,
        message: 'Movimientos de inventario obtenidos exitosamente',
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Get('products/:productId/movements')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async getProductMovements(
    @Param('productId') productId: number,
    @Query() query: GetProductMovementHistoryDto,
  ) {
    try {
      const startDate = query.startDate ? new Date(query.startDate) : undefined;
      const endDate = query.endDate ? new Date(query.endDate) : undefined;
      
      const result = await this.getProductMovementHistoryUseCase.execute(productId, startDate, endDate);
      return {
        success: true,
        message: 'Historial de movimientos del producto obtenido exitosamente',
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Get('products/:productId/stock')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async getCurrentStock(@Param('productId') productId: number) {
    try {
      const result = await this.getCurrentStockUseCase.execute(productId);
      return {
        success: true,
        message: 'Stock actual obtenido exitosamente',
        data: { productId, currentStock: result },
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Get('products/:productId/trend')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async getStockTrend(
    @Param('productId') productId: number,
    @Query() query: GetStockMovementTrendDto,
  ) {
    try {
      const result = await this.getStockMovementTrendUseCase.execute(productId, query.days);
      return {
        success: true,
        message: 'Tendencia de stock obtenida exitosamente',
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Get('stats')
  @Roles(UserRole.ADMIN)
  async getInventoryStats(@Query() query: GetInventoryStatsDto) {
    try {
      const startDate = query.startDate ? new Date(query.startDate) : undefined;
      const endDate = query.endDate ? new Date(query.endDate) : undefined;
      
      const result = await this.getInventoryStatsUseCase.execute(startDate, endDate);
      return {
        success: true,
        message: 'Estadísticas de inventario obtenidas exitosamente',
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Get('alerts/low-stock')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async getLowStockAlerts(@Query() query: GetLowStockAlertsDto) {
    try {
      const result = await this.getLowStockAlertsUseCase.execute(query.threshold);
      return {
        success: true,
        message: 'Alertas de stock bajo obtenidas exitosamente',
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Get('alerts/expired')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async getExpiredProducts() {
    try {
      const result = await this.getExpiredProductsUseCase.execute();
      return {
        success: true,
        message: 'Productos vencidos obtenidos exitosamente',
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Get('reports/stock')
  @Roles(UserRole.ADMIN)
  async getStockReport(@Query() query: GetInventoryStatsDto) {
    try {
      const startDate = query.startDate ? new Date(query.startDate) : undefined;
      const endDate = query.endDate ? new Date(query.endDate) : undefined;
      
      const stats = await this.getInventoryStatsUseCase.execute(startDate, endDate);
      const lowStock = await this.getLowStockAlertsUseCase.execute(10);
      const expired = await this.getExpiredProductsUseCase.execute();
      
      return {
        success: true,
        message: 'Reporte de inventario generado exitosamente',
        data: {
          stats,
          lowStockAlerts: lowStock,
          expiredProducts: expired,
          generatedAt: new Date(),
        },
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Get('reports/movements')
  @Roles(UserRole.ADMIN)
  async getMovementsReport(@Query() query: GetInventoryMovementsDto) {
    try {
      const filters = {
        productId: query.productId,
        type: query.type,
        reason: query.reason,
        userId: query.userId,
        location: query.location,
        startDate: query.startDate ? new Date(query.startDate) : undefined,
        endDate: query.endDate ? new Date(query.endDate) : undefined,
        referenceId: query.referenceId,
        referenceType: query.referenceType,
        batchNumber: query.batchNumber,
      };

      const pagination = {
        page: 1,
        limit: 1000, // Obtener todos los registros para el reporte
        sortBy: query.sortBy,
        sortOrder: query.sortOrder,
      };

      const movements = await this.getInventoryMovementsUseCase.execute(filters, pagination);
      const stats = await this.getInventoryStatsUseCase.execute(filters.startDate, filters.endDate);
      
      return {
        success: true,
        message: 'Reporte de movimientos generado exitosamente',
        data: {
          movements: movements.movements,
          total: movements.total,
          stats,
          period: {
            startDate: filters.startDate,
            endDate: filters.endDate,
          },
          generatedAt: new Date(),
        },
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Get('dashboard')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async getDashboard() {
    try {
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);

      const [
        todayStats,
        lowStockAlerts,
        expiredProducts,
        recentMovements,
      ] = await Promise.all([
        this.getInventoryStatsUseCase.execute(startOfDay, endOfDay),
        this.getLowStockAlertsUseCase.execute(10),
        this.getExpiredProductsUseCase.execute(),
        this.getInventoryMovementsUseCase.execute({}, { page: 1, limit: 10 }),
      ]);

      return {
        success: true,
        message: 'Dashboard de inventario obtenido exitosamente',
        data: {
          todayStats,
          lowStockAlerts: lowStockAlerts.slice(0, 5), // Solo mostrar 5
          expiredProducts: expiredProducts.slice(0, 5), // Solo mostrar 5
          recentMovements: recentMovements.movements,
          summary: {
            alertsCount: lowStockAlerts.length,
            expiredCount: expiredProducts.length,
            totalMovements: recentMovements.total,
          },
        },
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }
}