import { IsEnum, IsString, IsNumber, IsOptional, IsDateString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum CashRegisterStatus {
  CLOSED = 'closed',
  OPEN = 'open',
  SUSPENDED = 'suspended',
}

export enum MovementType {
  OPENING = 'opening',
  SALE = 'sale',
  EXPENSE = 'expense',
  INCOME = 'income',
  WITHDRAWAL = 'withdrawal',
  DEPOSIT = 'deposit',
  CLOSING = 'closing',
}

export class OpenCashRegisterDto {
  @ApiProperty({
    description: 'Nombre identificador de la caja',
    example: 'Caja Principal - Pasamanerías'
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Ubicación física de la caja',
    example: 'Tienda Centro - Mostrador Principal'
  })
  @IsString()
  location: string;

  @ApiProperty({
    description: 'Monto inicial de apertura',
    example: 150.00,
    minimum: 0
  })
  @IsNumber()
  @Min(0)
  openingAmount: number;
}

export class CloseCashRegisterDto {
  @ApiProperty({
    description: 'Monto de cierre calculado',
    example: 485.50,
    minimum: 0
  })
  @IsNumber()
  @Min(0)
  closingAmount: number;

  @ApiProperty({
    description: 'Observaciones del cierre',
    example: 'Ventas normales del día. Sin faltantes.',
    required: false
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    description: 'Monto real contado físicamente',
    example: 485.50,
    minimum: 0
  })
  @IsNumber()
  @Min(0)
  actualAmount: number;
}

export class RecordCashMovementDto {
  @ApiProperty({
    description: 'Tipo de movimiento en caja',
    example: 'EXPENSE',
    enum: MovementType
  })
  @IsEnum(MovementType)
  type: MovementType;

  @ApiProperty({
    description: 'Monto del movimiento',
    example: 25.00
  })
  @IsNumber()
  amount: number;

  @ApiProperty({
    description: 'Descripción del movimiento',
    example: 'Compra de materiales de limpieza'
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Referencia del movimiento (factura, boleta, etc.)',
    example: 'BOL-001234',
    required: false
  })
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiProperty({
    description: 'Notas adicionales',
    example: 'Productos para limpieza de estantería',
    required: false
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class GetCashRegistersDto {
  @IsOptional()
  @IsEnum(CashRegisterStatus)
  status?: CashRegisterStatus;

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
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number = 10;
}

export class GetCashMovementsDto {
  @IsOptional()
  @IsNumber()
  cashRegisterId?: number;

  @IsOptional()
  @IsNumber()
  userId?: number;

  @IsOptional()
  @IsEnum(MovementType)
  type?: MovementType;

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

export class CashRegisterFiltersDto {
  @IsOptional()
  @IsEnum(CashRegisterStatus)
  status?: CashRegisterStatus;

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
}

export class CashMovementFiltersDto {
  @IsOptional()
  @IsNumber()
  cashRegisterId?: number;

  @IsOptional()
  @IsEnum(MovementType)
  type?: MovementType;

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

export class CashRegisterResponseDto {
  id: number;
  name: string;
  location: string;
  userId: number;
  status: CashRegisterStatus;
  openingAmount: number;
  currentAmount: number;
  expectedAmount: number;
  totalSales: number;
  totalExpenses: number;
  totalWithdrawals: number;
  totalDeposits: number;
  openedAt: Date;
  closedAt?: Date;
  suspendedAt?: Date;
  resumedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class CashMovementResponseDto {
  id: number;
  cashRegisterId: number;
  type: MovementType;
  amount: number;
  description: string;
  reference?: string;
  userId: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}