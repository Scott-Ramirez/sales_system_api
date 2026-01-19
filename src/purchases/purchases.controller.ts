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
  CreatePurchaseDto,
  UpdatePurchaseDto,
  PurchaseFiltersDto,
  PurchaseResponseDto,
  CreatePurchaseItemDto,
  UpdatePurchaseItemDto,
  ReceivePurchaseDto,
} from './dto/purchase.dto';

// Use Cases
import { CreatePurchaseUseCase, NotFoundError as CreateNotFoundError, ConflictError as CreateConflictError } from './use-cases/create-purchase.use-case';
import {
  GetPurchasesUseCase,
  GetPurchaseByIdUseCase,
  GetPurchaseByNumberUseCase,
  GetPurchasesBySupplierUseCase,
  GetPurchasesByStatusUseCase,
  GetPendingPurchasesUseCase,
  GetOverduePurchasesUseCase,
  GetPurchaseStatsUseCase,
} from './use-cases/get-purchases.use-case';
import {
  UpdatePurchaseUseCase,
  ApprovePurchaseUseCase,
  SendPurchaseOrderUseCase,
  ReceivePurchaseUseCase,
  CancelPurchaseUseCase,
  DeletePurchaseUseCase,
  NotFoundError as ManageNotFoundError,
  ConflictError as ManageConflictError,
} from './use-cases/manage-purchases.use-case';
import {
  AddPurchaseItemUseCase,
  UpdatePurchaseItemUseCase,
  RemovePurchaseItemUseCase,
  NotFoundError as ItemNotFoundError,
  ConflictError as ItemConflictError,
} from './use-cases/manage-purchase-items.use-case';

import { PurchaseStatus } from './entities/purchase.entity';

@Controller('purchases')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PurchasesController {
  constructor(
    private readonly createPurchaseUseCase: CreatePurchaseUseCase,
    private readonly getPurchasesUseCase: GetPurchasesUseCase,
    private readonly getPurchaseByIdUseCase: GetPurchaseByIdUseCase,
    private readonly getPurchaseByNumberUseCase: GetPurchaseByNumberUseCase,
    private readonly getPurchasesBySupplierUseCase: GetPurchasesBySupplierUseCase,
    private readonly getPurchasesByStatusUseCase: GetPurchasesByStatusUseCase,
    private readonly getPendingPurchasesUseCase: GetPendingPurchasesUseCase,
    private readonly getOverduePurchasesUseCase: GetOverduePurchasesUseCase,
    private readonly getPurchaseStatsUseCase: GetPurchaseStatsUseCase,
    private readonly updatePurchaseUseCase: UpdatePurchaseUseCase,
    private readonly approvePurchaseUseCase: ApprovePurchaseUseCase,
    private readonly sendPurchaseOrderUseCase: SendPurchaseOrderUseCase,
    private readonly receivePurchaseUseCase: ReceivePurchaseUseCase,
    private readonly cancelPurchaseUseCase: CancelPurchaseUseCase,
    private readonly deletePurchaseUseCase: DeletePurchaseUseCase,
    private readonly addPurchaseItemUseCase: AddPurchaseItemUseCase,
    private readonly updatePurchaseItemUseCase: UpdatePurchaseItemUseCase,
    private readonly removePurchaseItemUseCase: RemovePurchaseItemUseCase,
  ) {}

  @Get()
  async getPurchases(@Query() filters: PurchaseFiltersDto): Promise<PurchaseResponseDto[]> {
    const purchases = await this.getPurchasesUseCase.execute(filters);
    return purchases.map(purchase => purchase.toResponse());
  }

  @Get('pending')
  async getPendingPurchases(): Promise<PurchaseResponseDto[]> {
    const purchases = await this.getPendingPurchasesUseCase.execute();
    return purchases.map(purchase => purchase.toResponse());
  }

  @Get('overdue')
  async getOverduePurchases(): Promise<PurchaseResponseDto[]> {
    const purchases = await this.getOverduePurchasesUseCase.execute();
    return purchases.map(purchase => purchase.toResponse());
  }

  @Get('stats')
  @Roles(UserRole.ADMIN)
  async getPurchaseStats(): Promise<{
    total: number;
    pending: number;
    approved: number;
    ordered: number;
    received: number;
    cancelled: number;
    totalAmount: number;
    overdueCount: number;
  }> {
    return await this.getPurchaseStatsUseCase.execute();
  }

  @Get('by-status/:status')
  async getPurchasesByStatus(@Param('status') status: PurchaseStatus): Promise<PurchaseResponseDto[]> {
    const purchases = await this.getPurchasesByStatusUseCase.execute(status);
    return purchases.map(purchase => purchase.toResponse());
  }

  @Get('by-supplier/:supplierId')
  async getPurchasesBySupplier(@Param('supplierId', ParseIntPipe) supplierId: number): Promise<PurchaseResponseDto[]> {
    const purchases = await this.getPurchasesBySupplierUseCase.execute(supplierId);
    return purchases.map(purchase => purchase.toResponse());
  }

  @Get('search/:purchaseNumber')
  async getPurchaseByNumber(@Param('purchaseNumber') purchaseNumber: string): Promise<PurchaseResponseDto> {
    const purchase = await this.getPurchaseByNumberUseCase.execute(purchaseNumber);
    if (!purchase) {
      throw new NotFoundException('Orden de compra no encontrada');
    }
    return purchase.toResponse();
  }

  @Get(':id')
  async getPurchaseById(@Param('id', ParseIntPipe) id: number): Promise<PurchaseResponseDto> {
    const purchase = await this.getPurchaseByIdUseCase.execute(id);
    if (!purchase) {
      throw new NotFoundException('Orden de compra no encontrada');
    }
    return purchase.toResponse();
  }

  @Post()
  @Roles(UserRole.ADMIN)
  async createPurchase(
    @Body() createPurchaseDto: CreatePurchaseDto,
    @CurrentUser() currentUser: any,
  ): Promise<PurchaseResponseDto> {
    try {
      createPurchaseDto.created_by = currentUser.sub;
      
      const purchase = await this.createPurchaseUseCase.execute(createPurchaseDto);
      return purchase.toResponse();
    } catch (error) {
      if (error instanceof CreateNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof CreateConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  async updatePurchase(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePurchaseDto: UpdatePurchaseDto,
  ): Promise<PurchaseResponseDto> {
    try {
      const purchase = await this.updatePurchaseUseCase.execute(id, updatePurchaseDto);
      return purchase.toResponse();
    } catch (error) {
      if (error instanceof ManageNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof ManageConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Put(':id/approve')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  async approvePurchase(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() currentUser: any,
  ): Promise<PurchaseResponseDto> {
    try {
      const purchase = await this.approvePurchaseUseCase.execute(id, currentUser.sub);
      return purchase.toResponse();
    } catch (error) {
      if (error instanceof ManageNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof ManageConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Put(':id/send-order')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  async sendPurchaseOrder(
    @Param('id', ParseIntPipe) id: number,
    @Body('order_date') orderDate?: string,
  ): Promise<PurchaseResponseDto> {
    try {
      const orderDateParsed = orderDate ? new Date(orderDate) : undefined;
      const purchase = await this.sendPurchaseOrderUseCase.execute(id, orderDateParsed);
      return purchase.toResponse();
    } catch (error) {
      if (error instanceof ManageNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof ManageConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Put(':id/receive')
  @HttpCode(HttpStatus.OK)
  async receivePurchase(
    @Param('id', ParseIntPipe) id: number,
    @Body() receivePurchaseDto: ReceivePurchaseDto,
    @CurrentUser() currentUser: any,
  ): Promise<PurchaseResponseDto> {
    try {
      receivePurchaseDto.received_by = currentUser.sub;
      const purchase = await this.receivePurchaseUseCase.execute(id, receivePurchaseDto);
      return purchase.toResponse();
    } catch (error) {
      if (error instanceof ManageNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof ManageConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Put(':id/cancel')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  async cancelPurchase(
    @Param('id', ParseIntPipe) id: number,
    @Body('reason') reason?: string,
  ): Promise<PurchaseResponseDto> {
    try {
      const purchase = await this.cancelPurchaseUseCase.execute(id, reason);
      return purchase.toResponse();
    } catch (error) {
      if (error instanceof ManageNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof ManageConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async deletePurchase(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    try {
      await this.deletePurchaseUseCase.execute(id);
      return { message: 'Orden de compra eliminada exitosamente' };
    } catch (error) {
      if (error instanceof ManageNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof ManageConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  // Purchase Items endpoints
  @Post(':id/items')
  @Roles(UserRole.ADMIN)
  async addPurchaseItem(
    @Param('id', ParseIntPipe) id: number,
    @Body() itemDto: CreatePurchaseItemDto,
  ): Promise<{ message: string }> {
    try {
      await this.addPurchaseItemUseCase.execute(id, itemDto);
      return { message: 'Item agregado exitosamente' };
    } catch (error) {
      if (error instanceof ItemNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof ItemConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Put('items/:itemId')
  @Roles(UserRole.ADMIN)
  async updatePurchaseItem(
    @Param('itemId', ParseIntPipe) itemId: number,
    @Body() itemDto: UpdatePurchaseItemDto,
  ): Promise<{ message: string }> {
    try {
      await this.updatePurchaseItemUseCase.execute(itemId, itemDto);
      return { message: 'Item actualizado exitosamente' };
    } catch (error) {
      if (error instanceof ItemNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof ItemConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Delete('items/:itemId')
  @Roles(UserRole.ADMIN)
  async removePurchaseItem(@Param('itemId', ParseIntPipe) itemId: number): Promise<{ message: string }> {
    try {
      await this.removePurchaseItemUseCase.execute(itemId);
      return { message: 'Item eliminado exitosamente' };
    } catch (error) {
      if (error instanceof ItemNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof ItemConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }
}