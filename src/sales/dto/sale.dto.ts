import { IsNotEmpty, IsString, IsOptional, IsEmail, IsNumber, Min, Max, IsEnum, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { SaleStatus, PaymentMethod } from '../../infrastructure/database/sale.entity';

export class CreateSaleDto {
  @ApiProperty({
    description: 'ID del cliente (opcional)',
    example: 123,
    required: false
  })
  @IsOptional()
  @IsNumber()
  customerId?: number;

  @ApiProperty({
    description: 'Nombre del cliente',
    example: 'Carmen Flores Vega',
    required: false
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  customerName?: string;

  @ApiProperty({
    description: 'Email del cliente',
    example: 'carmen.flores@gmail.com',
    required: false
  })
  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  @ApiProperty({
    description: 'Notas adicionales sobre la venta',
    example: 'Cliente frecuente, descuento aplicado en cintas',
    required: false
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class AddSaleItemDto {
  @ApiProperty({
    description: 'ID del producto a agregar',
    example: 5
  })
  @IsNumber()
  @Type(() => Number)
  productId: number;

  @ApiProperty({
    description: 'Cantidad del producto',
    example: 2
  })
  @IsNumber()
  @Type(() => Number)
  @Min(1, { message: 'Quantity must be at least 1' })
  quantity: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0, { message: 'Unit price must be at least 0' })
  unitPrice?: number;
}

export class UpdateSaleItemDto {
  @IsNumber()
  @Type(() => Number)
  @Min(1, { message: 'Quantity must be at least 1' })
  quantity: number;
}

export class ApplyDiscountDto {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0, { message: 'Discount amount must be at least 0' })
  amount?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0, { message: 'Discount percentage must be at least 0' })
  @Max(100, { message: 'Discount percentage cannot exceed 100' })
  percentage?: number;
}

export class ProcessPaymentDto {
  @IsEnum(PaymentMethod, { message: 'Invalid payment method' })
  paymentMethod: PaymentMethod;

  @IsNumber()
  @Type(() => Number)
  @Min(0, { message: 'Amount paid must be at least 0' })
  amountPaid: number;
}

export class UpdateSaleDto {
  @IsOptional()
  @IsNumber()
  customerId?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  customerName?: string;

  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsEnum(SaleStatus, { message: 'Invalid sale status' })
  status?: SaleStatus;
}