import { IsString, IsOptional, IsNumber, IsBoolean, IsEnum, IsArray, Length, Min, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ProductUnit } from '../../domain/entities/product.entity';

export class CreateProductDto {
  @ApiProperty({
    description: 'Nombre del producto',
    example: 'Cinta de Raso 2.5cm Rosa',
    minLength: 1,
    maxLength: 200
  })
  @IsString()
  @Length(1, 200)
  name: string;

  @ApiProperty({
    description: 'Descripción del producto',
    example: 'Cinta de raso de alta calidad, 2.5cm de ancho, color rosa intenso. Ideal para decoración, manualidades y empaques de regalo.',
    required: false
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Código de barras del producto',
    example: '7891234567890',
    required: false,
    maxLength: 100
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  barcode?: string;

  @ApiProperty({
    description: 'SKU (Stock Keeping Unit)',
    example: 'CINTA-RASO-25-ROSA',
    required: false,
    maxLength: 50
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  sku?: string;

  @ApiProperty({
    description: 'ID de la categoría',
    example: 1,
    minimum: 1
  })
  @IsInt()
  @Min(1)
  category_id: number;

  @ApiProperty({
    description: 'Precio de costo',
    example: 12.00,
    minimum: 0
  })
  @IsNumber()
  @Min(0)
  cost_price: number;

  @ApiProperty({
    description: 'Precio de venta al público',
    example: 15.50,
    minimum: 0
  })
  @IsNumber()
  @Min(0)
  sale_price: number;

  @ApiProperty({
    description: 'Cantidad inicial en stock',
    example: 24,
    required: false,
    minimum: 0
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @ApiProperty({
    description: 'Stock mínimo antes de alerta',
    example: 3,
    required: false,
    minimum: 1
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  min_stock?: number;

  @ApiProperty({
    description: 'Stock máximo recomendado',
    example: 50,
    required: false,
    minimum: 1
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  max_stock?: number;

  @ApiProperty({
    description: 'Unidad de medida',
    example: 'unit',
    enum: ProductUnit,
    required: false
  })
  @IsOptional()
  @IsEnum(ProductUnit)
  unit?: ProductUnit;

  @ApiProperty({
    description: 'Marca del producto',
    example: 'Satin Premium',
    required: false,
    maxLength: 100
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  brand?: string;

  @ApiProperty({
    description: 'Modelo del producto',
    example: 'Raso Premium',
    required: false,
    maxLength: 100
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  model?: string;

  @ApiProperty({
    description: 'Color del producto',
    example: 'Rosa Intenso',
    required: false,
    maxLength: 50
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  color?: string;

  @ApiProperty({
    description: 'Tamaño del producto',
    example: '2.5cm ancho',
    required: false,
    maxLength: 50
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  size?: string;

  @ApiProperty({
    description: 'Peso en gramos',
    example: 50.0,
    required: false,
    minimum: 0
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;

  @ApiProperty({
    description: 'Etiquetas para búsqueda',
    example: ['cinta', 'raso', 'decoración', 'manualidades'],
    required: false
  })
  @IsOptional()
  @IsArray()
  tags?: any[];
}

export class UpdateProductDto {
  @IsOptional()
  @IsString()
  @Length(1, 200)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  barcode?: string;

  @IsOptional()
  @IsString()
  @Length(1, 50)
  sku?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  category_id?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  cost_price?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  sale_price?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  min_stock?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  max_stock?: number;

  @IsOptional()
  @IsEnum(ProductUnit)
  unit?: ProductUnit;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  brand?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  model?: string;

  @IsOptional()
  @IsString()
  @Length(1, 50)
  color?: string;

  @IsOptional()
  @IsString()
  @Length(1, 50)
  size?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;

  @IsOptional()
  @IsArray()
  tags?: any[];
}

export class SearchProductsDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  category_id?: number;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;

  @IsOptional()
  @IsBoolean()
  low_stock?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number;
}