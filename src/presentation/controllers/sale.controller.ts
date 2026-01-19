import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';
import { UserRole } from '../../users/entities/user.entity';

// DTOs
import {
  CreateSaleDto,
  AddSaleItemDto,
  UpdateSaleItemDto,
  ApplyDiscountDto,
  ProcessPaymentDto,
} from '../../application/dtos/sales/sale.dto';
import {
  SaleFiltersDto,
  TopProductsDto,
  ProductSalesReportDto,
  UserSalesReportDto,
  SalesReportDto,
} from '../../application/dtos/sales/sale-filters.dto';

// Use Cases
import {
  CreateSaleUseCase,
  AddSaleItemUseCase,
  RemoveSaleItemUseCase,
  UpdateSaleItemQuantityUseCase,
} from '../../application/use-cases/sales/manage-sale-items.use-case';
import {
  ApplyDiscountUseCase,
  RemoveDiscountUseCase,
  ProcessSalePaymentUseCase,
  CancelSaleUseCase,
  RefundSaleUseCase,
} from '../../application/use-cases/sales/process-sale.use-case';
import {
  GetSalesUseCase,
  GetSaleByIdUseCase,
  GetSaleBySaleNumberUseCase,
  GetSalesSummaryUseCase,
  GetTopProductsUseCase,
  GetDailySalesUseCase,
  GetMonthlySalesUseCase,
  GetSalesReportUseCase,
  GetProductSalesReportUseCase,
  GetUserSalesReportUseCase,
} from '../../application/use-cases/sales/get-sales.use-case';

@Controller('sales')
@UseGuards(JwtAuthGuard)
export class SaleController {
  constructor(
    private readonly createSaleUseCase: CreateSaleUseCase,
    private readonly addSaleItemUseCase: AddSaleItemUseCase,
    private readonly removeSaleItemUseCase: RemoveSaleItemUseCase,
    private readonly updateSaleItemQuantityUseCase: UpdateSaleItemQuantityUseCase,
    private readonly applyDiscountUseCase: ApplyDiscountUseCase,
    private readonly removeDiscountUseCase: RemoveDiscountUseCase,
    private readonly processSalePaymentUseCase: ProcessSalePaymentUseCase,
    private readonly cancelSaleUseCase: CancelSaleUseCase,
    private readonly refundSaleUseCase: RefundSaleUseCase,
    private readonly getSalesUseCase: GetSalesUseCase,
    private readonly getSaleByIdUseCase: GetSaleByIdUseCase,
    private readonly getSaleBySaleNumberUseCase: GetSaleBySaleNumberUseCase,
    private readonly getSalesSummaryUseCase: GetSalesSummaryUseCase,
    private readonly getTopProductsUseCase: GetTopProductsUseCase,
    private readonly getDailySalesUseCase: GetDailySalesUseCase,
    private readonly getMonthlySalesUseCase: GetMonthlySalesUseCase,
    private readonly getSalesReportUseCase: GetSalesReportUseCase,
    private readonly getProductSalesReportUseCase: GetProductSalesReportUseCase,
    private readonly getUserSalesReportUseCase: GetUserSalesReportUseCase,
  ) {}

  @Post()
  async createSale(@Body() createSaleDto: CreateSaleDto, @CurrentUser() user: any) {
    return await this.createSaleUseCase.execute(createSaleDto, user.userId);
  }

  @Get()
  async getSales(@Query() filters: SaleFiltersDto) {
    return await this.getSalesUseCase.execute(filters);
  }

  @Get(':id')
  async getSaleById(@Param('id', ParseIntPipe) id: number) {
    return await this.getSaleByIdUseCase.execute(id);
  }

  @Get('number/:saleNumber')
  async getSaleBySaleNumber(@Param('saleNumber') saleNumber: string) {
    return await this.getSaleBySaleNumberUseCase.execute(saleNumber);
  }

  @Post(':id/items')
  async addItemToSale(
    @Param('id', ParseIntPipe) saleId: number,
    @Body() addSaleItemDto: AddSaleItemDto,
  ) {
    return await this.addSaleItemUseCase.execute(saleId, addSaleItemDto);
  }

  @Delete(':id/items/:productId')
  async removeItemFromSale(
    @Param('id', ParseIntPipe) saleId: number,
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return await this.removeSaleItemUseCase.execute(saleId, productId);
  }

  @Put(':id/items/:productId')
  async updateItemQuantity(
    @Param('id', ParseIntPipe) saleId: number,
    @Param('productId', ParseIntPipe) productId: number,
    @Body() updateSaleItemDto: UpdateSaleItemDto,
  ) {
    return await this.updateSaleItemQuantityUseCase.execute(
      saleId,
      productId,
      updateSaleItemDto.quantity,
    );
  }

  @Post(':id/discount')
  async applyDiscount(
    @Param('id', ParseIntPipe) saleId: number,
    @Body() applyDiscountDto: ApplyDiscountDto,
  ) {
    return await this.applyDiscountUseCase.execute(saleId, applyDiscountDto);
  }

  @Delete(':id/discount')
  async removeDiscount(@Param('id', ParseIntPipe) saleId: number) {
    return await this.removeDiscountUseCase.execute(saleId);
  }

  @Post(':id/payment')
  async processPayment(
    @Param('id', ParseIntPipe) saleId: number,
    @Body() processPaymentDto: ProcessPaymentDto,
  ) {
    return await this.processSalePaymentUseCase.execute(saleId, processPaymentDto);
  }

  @Put(':id/cancel')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @HttpCode(HttpStatus.OK)
  async cancelSale(@Param('id', ParseIntPipe) saleId: number) {
    return await this.cancelSaleUseCase.execute(saleId);
  }

  @Put(':id/refund')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @HttpCode(HttpStatus.OK)
  async refundSale(@Param('id', ParseIntPipe) saleId: number) {
    return await this.refundSaleUseCase.execute(saleId);
  }

  @Get('reports/summary')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getSalesSummary(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return await this.getSalesSummaryUseCase.execute(start, end);
  }

  @Get('reports/top-products')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getTopProducts(@Query() topProductsDto: TopProductsDto) {
    return await this.getTopProductsUseCase.execute(topProductsDto);
  }

  @Get('reports/daily/:date')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getDailySales(@Param('date') date: string) {
    return await this.getDailySalesUseCase.execute(new Date(date));
  }

  @Get('reports/monthly/:year/:month')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getMonthlySales(
    @Param('year', ParseIntPipe) year: number,
    @Param('month', ParseIntPipe) month: number,
  ) {
    return await this.getMonthlySalesUseCase.execute(year, month);
  }

  @Get('reports/sales')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getSalesReport(@Query() salesReportDto: SalesReportDto) {
    return await this.getSalesReportUseCase.execute(salesReportDto);
  }
}