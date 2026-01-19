import { IsString, Length, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    description: 'Nombre de usuario o email',
    example: 'propietaria_tienda',
    minLength: 3,
    maxLength: 50
  })
  @IsString()
  @Length(3, 50)
  username: string;

  @ApiProperty({
    description: 'Contraseña del usuario',
    example: 'MiTiendaSegura2024!',
    minLength: 6
  })
  @IsString()
  @MinLength(6)
  password: string;
}