import { IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshTokenDto {
  @ApiProperty({
    description: 'Token de actualización para obtener un nuevo access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  })
  @IsString()
  refresh_token: string;
}

export class ChangePasswordDto {
  @ApiProperty({
    description: 'Contraseña actual del usuario',
    example: 'mi-password-actual123',
    minLength: 6,
    maxLength: 100
  })
  @IsString()
  @Length(6, 100)
  current_password: string;

  @ApiProperty({
    description: 'Nueva contraseña que desea establecer',
    example: 'mi-nueva-password456',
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