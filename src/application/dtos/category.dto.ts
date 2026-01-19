import { IsString, IsOptional, IsBoolean, IsInt, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({
    description: 'Nombre de la categoría',
    example: 'Electrónicos',
    minLength: 1,
    maxLength: 100
  })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiProperty({
    description: 'Descripción de la categoría',
    example: 'Productos electrónicos y dispositivos',
    required: false
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'ID de la categoría padre (para subcategorías)',
    example: 1,
    required: false
  })
  @IsOptional()
  @IsInt()
  parent_id?: number;

  @ApiProperty({
    description: 'Icono de la categoría',
    example: 'fa-laptop',
    required: false,
    maxLength: 50
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  icon?: string;
}

export class UpdateCategoryDto {
  @IsOptional()
  @IsString()
  @Length(1, 100)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsInt()
  parent_id?: number;

  @IsOptional()
  @IsString()
  @Length(1, 50)
  icon?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}