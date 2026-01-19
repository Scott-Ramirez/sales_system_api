import {
  IsString,
  IsEmail,
  IsOptional,
  IsBoolean,
  Length,
  Matches,
  IsNumber,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSupplierDto {
  @ApiProperty({
    description: 'Nombre o razón social del proveedor',
    example: 'Distribuidora San Miguel E.I.R.L.',
    minLength: 2,
    maxLength: 100
  })
  @IsString()
  @Length(2, 100)
  name: string;

  @ApiProperty({
    description: 'RUC del proveedor (11 dígitos)',
    example: '20987654321',
    required: false,
    pattern: '^\\d{11}$',
    minLength: 11,
    maxLength: 11
  })
  @IsOptional()
  @IsString()
  @Length(11, 11)
  @Matches(/^\d{11}$/, { message: 'RUC debe tener 11 dígitos' })
  ruc?: string;

  @ApiProperty({
    description: 'Dirección física del proveedor',
    example: 'Av. Proceres 456, Gamarra, La Victoria, Lima',
    required: false,
    minLength: 1,
    maxLength: 255
  })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  address?: string;

  @ApiProperty({
    description: 'Número de teléfono de contacto',
    example: '+51 1 567-8901',
    required: false,
    pattern: '^[+]?[\\d\\s\\-()]+$',
    minLength: 9,
    maxLength: 20
  })
  @IsOptional()
  @IsString()
  @Length(9, 20)
  @Matches(/^[+]?[\d\s\-()]+$/, { message: 'Formato de teléfono inválido' })
  phone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @Length(2, 100)
  contact_person?: string;

  @IsOptional()
  @IsString()
  @Length(9, 20)
  @Matches(/^[+]?[\d\s\-()]+$/, { message: 'Formato de teléfono de contacto inválido' })
  contact_phone?: string;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  notes?: string;

  @IsOptional()
  @IsNumber()
  created_by?: number;
}

export class UpdateSupplierDto {
  @IsOptional()
  @IsString()
  @Length(2, 100)
  name?: string;

  @IsOptional()
  @IsString()
  @Length(11, 11)
  @Matches(/^\d{11}$/, { message: 'RUC debe tener 11 dígitos' })
  ruc?: string;

  @IsOptional()
  @IsString()
  @Length(1, 255)
  address?: string;

  @IsOptional()
  @IsString()
  @Length(9, 20)
  @Matches(/^[+]?[\d\s\-()]+$/, { message: 'Formato de teléfono inválido' })
  phone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @Length(2, 100)
  contact_person?: string;

  @IsOptional()
  @IsString()
  @Length(9, 20)
  @Matches(/^[+]?[\d\s\-()]+$/, { message: 'Formato de teléfono de contacto inválido' })
  contact_phone?: string;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  notes?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class SupplierFiltersDto {
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  search?: string;

  @IsOptional()
  @IsBoolean()
  has_contact?: boolean;

  @IsOptional()
  @IsNumber()
  created_by?: number;
}

export class SupplierResponseDto {
  id: number;
  name: string;
  ruc?: string;
  address?: string;
  phone?: string;
  email?: string;
  contact_person?: string;
  contact_phone?: string;
  notes?: string;
  is_active: boolean;
  created_by?: number;
  created_at: Date;
  updated_at: Date;
}