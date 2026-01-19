import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../users/entities/user.entity';

export class UserResponseDto {
  @ApiProperty({
    description: 'ID único del usuario',
    example: 1
  })
  id: number;

  @ApiProperty({
    description: 'Nombre de usuario',
    example: 'adminuser'
  })
  username: string;

  @ApiProperty({
    description: 'Correo electrónico',
    example: 'admin@ejemplo.com'
  })
  email: string;

  @ApiProperty({
    description: 'Nombre completo',
    example: 'Juan Pérez García'
  })
  full_name: string;

  @ApiProperty({
    description: 'Rol del usuario',
    enum: UserRole,
    example: UserRole.ADMIN
  })
  role: UserRole;

  @ApiProperty({
    description: 'Número de teléfono',
    example: '+1234567890',
    required: false
  })
  phone?: string;

  @ApiProperty({
    description: 'Estado activo del usuario',
    example: true
  })
  is_active: boolean;

  @ApiProperty({
    description: 'Fecha de creación',
    example: '2024-01-10T19:00:00Z'
  })
  created_at: Date;

  @ApiProperty({
    description: 'Fecha de actualización',
    example: '2024-01-10T19:00:00Z'
  })
  updated_at: Date;

  constructor(
    id: number,
    username: string,
    email: string,
    full_name: string,
    role: UserRole,
    phone: string | undefined,
    is_active: boolean,
    created_at: Date,
    updated_at: Date,
  ) {
    this.id = id;
    this.username = username;
    this.email = email;
    this.full_name = full_name;
    this.role = role;
    this.phone = phone;
    this.is_active = is_active;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }
}