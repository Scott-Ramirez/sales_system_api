import { IsString, IsEmail, MinLength, IsOptional, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    description: 'Nombre de usuario único',
    example: 'propietaria_tienda',
    minLength: 3,
    maxLength: 50
  })
  @IsString()
  @Length(3, 50)
  username: string;

  @ApiProperty({
    description: 'Correo electrónico del usuario',
    example: 'propietaria@pasamanerias-hermana.com'
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Contraseña del usuario',
    example: 'MiTiendaSegura2024!',
    minLength: 6
  })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({
    description: 'Nombre completo del usuario',
    example: 'Carmen Rosa Vega Flores',
    minLength: 2,
    maxLength: 100
  })
  @IsString()
  @Length(2, 100)
  full_name: string;

  @ApiProperty({
    description: 'Número de teléfono (opcional)',
    example: '+51 987-456-123',
    required: false
  })
  @IsOptional()
  @IsString()
  @Length(10, 20)
  phone?: string;
}