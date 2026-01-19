import { IsEnum, IsString, IsNumber, IsOptional, IsDateString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MovementType, MovementReason } from '../entities/inventory-movement.entity';

export { MovementType, MovementReason };

export class CreateInventoryMovementDto {
  @ApiProperty({
    description: 'ID del producto para el movimiento',
    example: 15
  })
  @IsNumber()
  productId: number;

  @ApiProperty({
    description: 'Tipo de movimiento de inventario',
    example: 'ENTRY',
    enum: MovementType
  })
  @IsEnum(MovementType)
  type: MovementType;

  @ApiProperty({
    description: 'Cantidad de productos',
    example: 12,
    minimum: 0
  })
  @IsNumber()
  @Min(0)
  quantity: number;

  @ApiProperty({
    description: 'Razón del movimiento',
    example: 'PURCHASE',
    enum: MovementReason
  })
  @IsEnum(MovementReason)
  reason: MovementReason;

  @ApiProperty({
    description: 'Notas adicionales sobre el movimiento',
    example: 'Ingreso de cintas de raso nuevas del proveedor San Miguel',
    required: false
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    description: 'Referencia del documento (factura, orden, etc.)',
    example: 'FAC-SM-2024-0567',
    required: false
  })
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiProperty({
    description: 'Fecha de vencimiento del producto (formato ISO)',
    example: '2026-06-30',
    required: false
  })
  @IsOptional()
  @IsDateString()
  expirationDate?: string;
}

export class AdjustInventoryDto {
  @IsNumber()
  productId: number;

  @IsNumber()
  newQuantity: number;

  @IsEnum(MovementReason)
  reason: MovementReason;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class GetInventoryMovementsDto {
  @IsOptional()
  @IsNumber()
  productId?: number;

  @IsOptional()
  @IsNumber()
  userId?: number;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsEnum(MovementType)
  type?: MovementType;

  @IsOptional()
  @IsEnum(MovementReason)
  reason?: MovementReason;

  @IsOptional()
  @IsString()
  referenceId?: string;

  @IsOptional()
  @IsString()
  referenceType?: string;

  @IsOptional()
  @IsString()
  batchNumber?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsString()
  sortOrder?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number = 10;
}

export class GetProductMovementHistoryDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number = 10;
}

export class GetInventoryStatsDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class GetLowStockAlertsDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  threshold?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number = 10;
}

export class GetStockMovementTrendDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  period?: string = 'daily'; // daily, weekly, monthly

  @IsOptional()
  @IsNumber()
  days?: number;
}

export class InventoryMovementResponseDto {
  id: number;
  productId: number;
  type: MovementType;
  quantity: number;
  reason: MovementReason;
  notes?: string;
  reference?: string;
  userId: number;
  createdAt: Date;
}

export class InventoryStatsResponseDto {
  totalProducts: number;
  lowStockProducts: number;
  expiredProducts: number;
  totalValue: number;
  movementsToday: number;
  movementsThisWeek: number;
  movementsThisMonth: number;
}

export class LowStockAlertResponseDto {
  productId: number;
  productName: string;
  currentStock: number;
  minimumStock: number;
  difference: number;
}