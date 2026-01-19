import {
  IsString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsBoolean,
  Length,
  Matches,
  IsNumber,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../entities/user.entity';

export class CreateUserDto {
  @ApiProperty({
    description: 'Nombre de usuario único',
    example: 'maria_vendedora',
    minLength: 3,
    maxLength: 50,
    pattern: '^[a-zA-Z0-9_]+$'
  })
  @IsString()
  @Length(3, 50)
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'El username solo puede contener letras, números y guiones bajos',
  })
  username: string;

  @ApiProperty({
    description: 'Correo electrónico del usuario',
    example: 'maria.gonzalez@pasamanerias.com'
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Contraseña del usuario',
    example: 'MiTienda123!',
    minLength: 6,
    maxLength: 100
  })
  @IsString()
  @Length(6, 100)
  password: string;

  @ApiProperty({
    description: 'Nombre completo del usuario',
    example: 'María Elena González',
    minLength: 2,
    maxLength: 100
  })
  @IsString()
  @Length(2, 100)
  full_name: string;

  @ApiProperty({
    description: 'Rol del usuario en la tienda',
    example: 'EMPLOYEE',
    enum: UserRole,
    required: false
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @ApiProperty({
    description: 'Teléfono de contacto',
    example: '+51 987-654-321',
    required: false
  })
  @IsOptional()
  @IsString()
  @Length(10, 20)
  @Matches(/^[+]?[\d\s\-()]+$/, {
    message: 'Formato de teléfono inválido',
  })
  phone?: string;

  @IsOptional()
  @IsNumber()
  created_by?: number;
}

export class UpdateUserDto {
  @ApiProperty({
    description: 'Nuevo nombre de usuario',
    example: 'ana_cajera',
    required: false
  })
  @IsOptional()
  @IsString()
  @Length(3, 50)
  @Matches(/^[a-zA-Z0-9_]+$/)
  username?: string;

  @ApiProperty({
    description: 'Nuevo correo electrónico',
    example: 'ana.martinez@pasamanerias.com',
    required: false
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    description: 'Nuevo nombre completo',
    example: 'Ana Lucia Martínez Ruiz',
    required: false
  })
  @IsOptional()
  @IsString()
  @Length(2, 100)
  full_name?: string;

  @ApiProperty({
    description: 'Nuevo rol del usuario',
    example: 'CASHIER',
    enum: UserRole,
    required: false
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @ApiProperty({
    description: 'Nuevo teléfono de contacto',
    example: '+51 945-123-456',
    required: false
  })
  @IsOptional()
  @IsString()
  @Length(10, 20)
  @Matches(/^[+]?[\d\s\-()]+$/)
  phone?: string;

  @ApiProperty({
    description: 'Estado activo del usuario',
    example: true,
    required: false
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class ChangePasswordDto {
  @ApiProperty({
    description: 'Contraseña actual del usuario',
    example: 'MiTienda123!',
    minLength: 6,
    maxLength: 100
  })
  @IsString()
  @Length(6, 100)
  current_password: string;

  @ApiProperty({
    description: 'Nueva contraseña que desea establecer',
    example: 'NuevaPassword456!',
    minLength: 6,
    maxLength: 100
  })
  @IsString()
  @Length(6, 100)
  new_password: string;

  @ApiProperty({
    description: 'Confirmación de la nueva contraseña (debe coincidir)',
    example: 'mi-nueva-password456',
    minLength: 6,
    maxLength: 100
  })
  @IsString()
  @Length(6, 100)
  confirm_password: string;
}

export class AdminChangePasswordDto {
  @ApiProperty({
    description: 'Nueva contraseña para el usuario (solo admin)',
    example: 'nueva-password-admin789',
    minLength: 6,
    maxLength: 100
  })
  @IsString()
  @Length(6, 100)
  new_password: string;

  @ApiProperty({
    description: 'Confirmación de la nueva contraseña (debe coincidir)',
    example: 'nueva-password-admin789',
    minLength: 6,
    maxLength: 100
  })
  @IsString()
  @Length(6, 100)
  confirm_password: string;
}

export class UserFiltersDto {
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  search?: string;

  @IsOptional()
  @IsNumber()
  created_by?: number;
}

export class UserResponseDto {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  is_active: boolean;
  created_by?: number;
  created_at: Date;
  updated_at: Date;
}