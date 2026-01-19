import { IsEnum, IsNumber, IsOptional, IsString, IsDateString, IsPositive, Min } from 'class-validator';
import { MovementType, MovementReason } from '../../domain/entities/inventory-movement';

export class CreateInventoryMovementDto {
  @IsNumber()
  @IsPositive()
  productId: number;

  @IsEnum(MovementType)
  type: MovementType;

  @IsEnum(MovementReason)
  reason: MovementReason;

  @IsNumber()
  @IsPositive()
  quantity: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  unitCost?: number;

  @IsOptional()
  @IsNumber()
  referenceId?: number;

  @IsOptional()
  @IsString()
  referenceType?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  batchNumber?: string;

  @IsOptional()
  @IsDateString()
  expirationDate?: string;
}

export class AdjustInventoryDto {
  @IsNumber()
  @Min(0)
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
  @IsEnum(MovementType)
  type?: MovementType;

  @IsOptional()
  @IsEnum(MovementReason)
  reason?: MovementReason;

  @IsOptional()
  @IsNumber()
  userId?: number;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsNumber()
  referenceId?: number;

  @IsOptional()
  @IsString()
  referenceType?: string;

  @IsOptional()
  @IsString()
  batchNumber?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}

export class GetProductMovementHistoryDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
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
  threshold?: number = 10;
}

export class GetStockMovementTrendDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  days?: number = 30;
}