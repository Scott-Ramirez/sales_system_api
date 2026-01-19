import { IsString, IsOptional, IsBoolean, IsInt, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({
    description: 'Nombre de la categoría',
    example: 'Pasamanerías',
    minLength: 1,
    maxLength: 100
  })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiProperty({
    description: 'Descripción opcional de la categoría',
    example: 'Cintas, encajes, botones, hilos y accesorios para costura y manualidades',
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
    description: 'Icono representativo de la categoría',
    example: 'fas fa-mobile-alt',
    required: false,
    minLength: 1,
    maxLength: 50
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  icon?: string;
}

export class UpdateCategoryDto {
  @ApiProperty({
    description: 'Nuevo nombre de la categoría',
    example: 'Dispositivos Móviles',
    required: false,
    minLength: 1,
    maxLength: 100
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  name?: string;

  @ApiProperty({
    description: 'Nueva descripción de la categoría',
    example: 'Gaseosas, refrescos y bebidas carbonatadas de diferentes marcas y sabores',
    required: false
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Nuevo ID de categoría padre',
    example: 2,
    required: false
  })
  @IsOptional()
  @IsInt()
  parent_id?: number;

  @ApiProperty({
    description: 'Nuevo icono de la categoría',
    example: 'fas fa-smartphone',
    required: false,
    minLength: 1,
    maxLength: 50
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  icon?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}