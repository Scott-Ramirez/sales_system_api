import {
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  IsArray,
  ValidateNested,
  IsDateString,
  Length,
  Min,
  Max,
  IsPositive,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { PurchaseStatus } from '../entities/purchase.entity';

export class CreatePurchaseItemDto {
  @ApiProperty({
    description: 'ID del producto',
    example: 15
  })
  @IsNumber()
  @IsPositive()
  product_id: number;

  @ApiProperty({
    description: 'Nombre del producto',
    example: 'Cinta de Raso 2.5cm Rosa'
  })
  @IsString()
  @Length(1, 100)
  product_name: string;

  @ApiProperty({
    description: 'Código SKU del producto',
    example: 'CINTA-RASO-25-ROSA',
    required: false
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  product_sku?: string;

  @ApiProperty({
    description: 'Cantidad a comprar',
    example: 12
  })
  @IsNumber()
  @IsPositive()
  @Min(0.01)
  @Max(99999.99)
  quantity: number;

  @ApiProperty({
    description: 'Precio unitario de compra',
    example: 12.50
  })
  @IsNumber()
  @IsPositive()
  @Min(0.01)
  unit_price: number;

  @ApiProperty({
    description: 'Precio especial del proveedor',
    example: 11.00,
    required: false
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  supplier_price?: number | null;

  @ApiProperty({
    description: 'Observaciones del ítem',
    example: 'Verificar que el color sea rosa intenso',
    required: false
  })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  notes?: string;
}

export class CreatePurchaseDto {
  @ApiProperty({
    description: 'ID del proveedor',
    example: 5
  })
  @IsNumber()
  @IsPositive()
  supplier_id: number;

  @ApiProperty({
    description: 'Fecha de la orden',
    example: '2026-01-15T10:30:00.000Z',
    required: false
  })
  @IsOptional()
  @IsDateString()
  order_date?: string;

  @ApiProperty({
    description: 'Fecha esperada de entrega',
    example: '2026-01-22T16:00:00.000Z',
    required: false
  })
  @IsOptional()
  @IsDateString()
  expected_date?: string;

  @ApiProperty({
    description: 'Observaciones de la compra',
    example: 'Entrega urgente para día de San Valentín. Coordinar con almacén.',
    required: false
  })
  @IsOptional()
  @IsString()
  @Length(1, 1000)
  notes?: string;

  @ApiProperty({
    description: 'Lista de productos a comprar',
    type: [CreatePurchaseItemDto],
    example: [
      {
        product_id: 15,
        product_name: 'Cinta de Raso 2.5cm Rosa',
        product_sku: 'CINTA-RASO-25-ROSA',
        quantity: 12,
        unit_price: 12.50,
        supplier_price: 11.00,
        notes: 'Verificar color rosa intenso'
      },
      {
        product_id: 8,
        product_name: 'Coca Cola 600ml',
        product_sku: 'COCA-600',
        quantity: 24,
        unit_price: 2.50,
        notes: 'Fecha de vencimiento mínima 6 meses'
      }
    ]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePurchaseItemDto)
  items: CreatePurchaseItemDto[];

  @ApiProperty({
    description: 'ID del usuario que crea la compra',
    example: 1,
    required: false
  })
  @IsOptional()
  @IsNumber()
  created_by?: number;
}

export class UpdatePurchaseDto {
  @ApiProperty({
    description: 'Nuevo ID del proveedor',
    example: 3,
    required: false
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  supplier_id?: number;

  @ApiProperty({
    description: 'Estado de la compra',
    example: 'RECEIVED',
    enum: PurchaseStatus,
    required: false
  })
  @IsOptional()
  @IsEnum(PurchaseStatus)
  status?: PurchaseStatus;

  @ApiProperty({
    description: 'Nueva fecha de orden',
    example: '2026-01-16T08:00:00.000Z',
    required: false
  })
  @IsOptional()
  @IsDateString()
  order_date?: string;

  @ApiProperty({
    description: 'Nueva fecha esperada',
    example: '2026-01-25T17:00:00.000Z',
    required: false
  })
  @IsOptional()
  @IsDateString()
  expected_date?: string;

  @ApiProperty({
    description: 'Fecha real de recepción',
    example: '2026-01-20T14:30:00.000Z',
    required: false
  })
  @IsOptional()
  @IsDateString()
  received_date?: string;

  @ApiProperty({
    description: 'Observaciones actualizadas',
    example: 'Mercadería recibida completa. Cintas en perfecto estado.',
    required: false
  })
  @IsOptional()
  @IsString()
  @Length(1, 1000)
  notes?: string;

  @ApiProperty({
    description: 'Usuario que recibió la mercadería',
    example: 2,
    required: false
  })
  @IsOptional()
  @IsNumber()
  received_by?: number;
}

export class UpdatePurchaseItemDto {
  @IsOptional()
  @IsNumber()
  @IsPositive()
  product_id?: number;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  product_name?: string;

  @IsOptional()
  @IsString()
  @Length(1, 50)
  product_sku?: string;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Min(0.01)
  @Max(99999.99)
  quantity?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Min(0.01)
  unit_price?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  supplier_price?: number | null;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  notes?: string;
}

export class ReceiveItemDto {
  @IsNumber()
  @IsPositive()
  item_id: number;

  @IsNumber()
  @Min(0)
  @Max(99999.99)
  received_quantity: number;
}

export class ReceivePurchaseDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReceiveItemDto)
  items: ReceiveItemDto[];

  @IsOptional()
  @IsNumber()
  received_by?: number;
}

export class PurchaseFiltersDto {
  @IsOptional()
  @IsEnum(PurchaseStatus)
  status?: PurchaseStatus;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  supplier_id?: number;

  @IsOptional()
  @IsNumber()
  created_by?: number;

  @IsOptional()
  @IsDateString()
  date_from?: string;

  @IsOptional()
  @IsDateString()
  date_to?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  search?: string;
}

export class PurchaseResponseDto {
  id: number;
  purchase_number: string;
  supplier_id: number;
  supplier: any;
  status: PurchaseStatus;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  order_date?: Date;
  expected_date?: Date;
  received_date?: Date;
  notes?: string;
  created_by?: number;
  received_by?: number;
  items: PurchaseItemResponseDto[];
  created_at: Date;
  updated_at: Date;
  total_items: number;
}

export class PurchaseItemResponseDto {
  id: number;
  purchase_id: number;
  product_id: number;
  product_name: string;
  product_sku?: string;
  quantity: number;
  unit_price: number;
  supplier_price?: number | null;
  total_price: number;
  notes?: string;
  received_quantity: number;
  pending_quantity: number;
  received_percentage: number;
  is_fully_received: boolean;
  is_partially_received: boolean;
}