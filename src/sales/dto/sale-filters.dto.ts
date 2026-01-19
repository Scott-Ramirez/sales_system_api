import { IsOptional, IsString, IsNumber, IsEnum, IsDateString, Min, Max } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { SaleStatus, PaymentMethod } from '../../infrastructure/database/sale.entity';

export class SaleFiltersDto {
  @ApiProperty({
    description: 'Fecha inicial para filtrar ventas',
    example: '2026-01-01',
    required: false
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({
    description: 'Fecha final para filtrar ventas',
    example: '2026-01-31',
    required: false
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({
    description: 'Estado de la venta',
    example: 'COMPLETED',
    enum: SaleStatus,
    required: false
  })
  @IsOptional()
  @IsEnum(SaleStatus, { message: 'Invalid sale status' })
  status?: SaleStatus;

  @ApiProperty({
    description: 'ID del usuario vendedor',
    example: 1,
    required: false
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  userId?: number;

  @ApiProperty({
    description: 'ID del cliente',
    example: 5,
    required: false
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  customerId?: number;

  @ApiProperty({
    description: 'Nombre del cliente para buscar',
    example: 'Carmen Flores',
    required: false
  })
  @IsOptional()
  @IsString()
  customerName?: string;

  @IsOptional()
  @IsString()
  saleNumber?: string;

  @IsOptional()
  @IsEnum(PaymentMethod, { message: 'Invalid payment method' })
  paymentMethod?: PaymentMethod;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0, { message: 'Minimum amount must be at least 0' })
  minAmount?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0, { message: 'Maximum amount must be at least 0' })
  maxAmount?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(1, { message: 'Page must be at least 1' })
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(100, { message: 'Limit cannot exceed 100' })
  limit?: number = 10;
}

export class SalesReportDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsEnum(SaleStatus, { message: 'Invalid sale status' })
  status?: SaleStatus;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  userId?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  customerId?: number;

  @IsOptional()
  @IsEnum(PaymentMethod, { message: 'Invalid payment method' })
  paymentMethod?: PaymentMethod;
}

export class ProductSalesReportDto {
  @IsNumber()
  @Type(() => Number)
  productId: number;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class UserSalesReportDto {
  @IsNumber()
  @Type(() => Number)
  userId: number;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class TopProductsDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(50, { message: 'Limit cannot exceed 50' })
  limit?: number = 10;
}