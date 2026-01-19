import { Controller, Post, Get, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RolesGuard } from '../presentation/guards/roles.guard';
import { Roles } from '../presentation/decorators/roles.decorator';
import { UserRole } from '../infrastructure/database/user.entity';

// DTOs
import {
  OpenCashRegisterDto,
  CloseCashRegisterDto,
  RecordCashMovementDto,
  GetCashRegistersDto,
  GetCashMovementsDto,
} from './dto/cash-register.dto';

// Use Cases
import { OpenCashRegisterUseCase } from './use-cases/open-cash-register.use-case';
import { CloseCashRegisterUseCase } from './use-cases/close-cash-register.use-case';
import { RecordCashMovementUseCase } from './use-cases/record-cash-movement.use-case';
import { GetCashRegistersUseCase } from './use-cases/get-cash-registers.use-case';
import { GetCashRegisterByIdUseCase } from './use-cases/get-cash-register-by-id.use-case';
import { GetCashRegisterAuditUseCase } from './use-cases/get-cash-register-audit.use-case';
import { GetCashMovementsUseCase } from './use-cases/get-cash-movements.use-case';
import { SuspendCashRegisterUseCase } from './use-cases/suspend-cash-register.use-case';
import { ResumeCashRegisterUseCase } from './use-cases/resume-cash-register.use-case';

@ApiTags('Caja Registradora')
@ApiBearerAuth()
@Controller('cash-registers')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class CashRegisterController {
  constructor(
    private readonly openCashRegisterUseCase: OpenCashRegisterUseCase,
    private readonly closeCashRegisterUseCase: CloseCashRegisterUseCase,
    private readonly recordCashMovementUseCase: RecordCashMovementUseCase,
    private readonly getCashRegistersUseCase: GetCashRegistersUseCase,
    private readonly getCashRegisterByIdUseCase: GetCashRegisterByIdUseCase,
    private readonly getCashRegisterAuditUseCase: GetCashRegisterAuditUseCase,
    private readonly getCashMovementsUseCase: GetCashMovementsUseCase,
    private readonly suspendCashRegisterUseCase: SuspendCashRegisterUseCase,
    private readonly resumeCashRegisterUseCase: ResumeCashRegisterUseCase,
  ) {}

  @Post('open')
  @ApiOperation({ summary: 'Abrir caja registradora' })
  @ApiResponse({ status: 201, description: 'Caja registradora abierta exitosamente' })
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async openCashRegister(@Body() dto: OpenCashRegisterDto, @Request() req) {
    try {
      const result = await this.openCashRegisterUseCase.execute({
        ...dto,
        userId: req.user.id,
      });
      return {
        success: true,
        message: 'Caja registradora abierta exitosamente',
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

  @Put(':id/close')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async closeCashRegister(
    @Param('id') id: number,
    @Body() dto: CloseCashRegisterDto,
    @Request() req,
  ) {
    try {
      const result = await this.closeCashRegisterUseCase.execute({
        cashRegisterId: id,
        closingAmount: dto.actualAmount,
        notes: dto.notes,
      });
      return {
        success: true,
        message: 'Caja registradora cerrada exitosamente',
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

  @Put(':id/suspend')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async suspendCashRegister(@Param('id') id: number, @Request() req) {
    try {
      const result = await this.suspendCashRegisterUseCase.execute(id, req.user.id);
      return {
        success: true,
        message: 'Caja registradora suspendida exitosamente',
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

  @Put(':id/resume')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async resumeCashRegister(@Param('id') id: number, @Request() req) {
    try {
      const result = await this.resumeCashRegisterUseCase.execute(id, req.user.id);
      return {
        success: true,
        message: 'Caja registradora reanudada exitosamente',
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

  @Post(':id/movements')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async recordMovement(
    @Param('id') cashRegisterId: number,
    @Body() dto: RecordCashMovementDto,
    @Request() req,
  ) {
    try {
      const result = await this.recordCashMovementUseCase.execute({
        cashRegisterId,
        userId: req.user.id,
        type: dto.type,
        amount: dto.amount,
        description: dto.description,
        reference: dto.reference,
      });
      return {
        success: true,
        message: 'Movimiento registrado exitosamente',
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

  @Get()
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async getCashRegisters(@Query() query: GetCashRegistersDto) {
    try {
      const filters = {
        status: query.status,
        userId: query.userId,
        location: query.location,
      };

      const pagination = {
        page: query.page || 1,
        limit: query.limit || 10,
      };

      const result = await this.getCashRegistersUseCase.execute(filters, pagination);
      return {
        success: true,
        message: 'Cajas registradoras obtenidas exitosamente',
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

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async getCashRegisterById(@Param('id') id: number) {
    try {
      const result = await this.getCashRegisterByIdUseCase.execute(id);
      return {
        success: true,
        message: 'Caja registradora obtenida exitosamente',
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

  @Get(':id/audit')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async getCashRegisterAudit(@Param('id') id: number) {
    try {
      const result = await this.getCashRegisterAuditUseCase.execute(id);
      return {
        success: true,
        message: 'Auditoría de caja obtenida exitosamente',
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

  @Get('movements/all')
  @Roles(UserRole.ADMIN)
  async getAllMovements(@Query() query: GetCashMovementsDto) {
    try {
      // For now, we need a cashRegisterId. If not provided, this endpoint can't work properly
      if (!query.cashRegisterId) {
        return {
          success: false,
          message: 'cashRegisterId is required',
          data: null,
        };
      }

      const result = await this.getCashMovementsUseCase.execute(query.cashRegisterId);
      return {
        success: true,
        message: 'Movimientos obtenidos exitosamente',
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

  @Get(':id/movements')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async getCashRegisterMovements(
    @Param('id') cashRegisterId: number,
    @Query() query: GetCashMovementsDto,
  ) {
    try {
      const result = await this.getCashMovementsUseCase.execute(cashRegisterId);
      return {
        success: true,
        message: 'Movimientos de caja obtenidos exitosamente',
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

  @Get('my/active')
  @Roles(UserRole.ADMIN, UserRole.WORKER)
  async getMyActiveCashRegister(@Request() req) {
    try {
      // This would require a new use case to find active cash register by user
      const result = await this.getCashRegistersUseCase.execute(
        { userId: req.user.id, status: 'open' as any },
        { page: 1, limit: 1 },
      );
      
      const activeCashRegister = result[0] || null;
      
      return {
        success: true,
        message: activeCashRegister 
          ? 'Caja registradora activa encontrada' 
          : 'No hay caja registradora activa',
        data: activeCashRegister,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Get('user/:userId')
  @Roles(UserRole.ADMIN)
  async getUserCashRegisters(@Param('userId') userId: number, @Query() query: GetCashRegistersDto) {
    try {
      const filters = {
        userId,
        status: query.status,
        location: query.location,
      };

      const pagination = {
        page: query.page || 1,
        limit: query.limit || 10,
      };

      const result = await this.getCashRegistersUseCase.execute(filters, pagination);
      return {
        success: true,
        message: 'Cajas registradoras del usuario obtenidas exitosamente',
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

  @Get('reports/daily')
  @Roles(UserRole.ADMIN)
  async getDailyReport(@Query('date') date: string, @Query('userId') userId?: number) {
    try {
      // This would require implementing daily report functionality
      return {
        success: true,
        message: 'Reporte diario generado exitosamente',
        data: {
          date,
          userId,
          message: 'Funcionalidad de reporte diario pendiente de implementar',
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

  @Get('reports/monthly')
  @Roles(UserRole.ADMIN)
  async getMonthlyReport(
    @Query('year') year: number,
    @Query('month') month: number,
    @Query('userId') userId?: number,
  ) {
    try {
      // This would require implementing monthly report functionality
      return {
        success: true,
        message: 'Reporte mensual generado exitosamente',
        data: {
          year,
          month,
          userId,
          message: 'Funcionalidad de reporte mensual pendiente de implementar',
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

  @Get('reports/cash-flow')
  @Roles(UserRole.ADMIN)
  async getCashFlowReport(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    try {
      // This would require implementing cash flow report functionality
      return {
        success: true,
        message: 'Reporte de flujo de caja generado exitosamente',
        data: {
          startDate,
          endDate,
          message: 'Funcionalidad de reporte de flujo de caja pendiente de implementar',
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