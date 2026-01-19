import { ApiProperty } from '@nestjs/swagger';

export class AuthResponseDto {
  @ApiProperty({
    description: 'Token de acceso JWT',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  })
  access_token: string;

  @ApiProperty({
    description: 'Token de actualización (opcional)',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    required: false
  })
  refresh_token?: string;

  @ApiProperty({
    description: 'Tiempo de expiración en segundos',
    example: 86400
  })
  expires_in: number;

  @ApiProperty({
    description: 'Tipo de token',
    example: 'Bearer'
  })
  token_type: string;
  
  constructor(access_token: string, refresh_token?: string, expires_in: number = 86400) {
    this.access_token = access_token;
    this.refresh_token = refresh_token;
    this.expires_in = expires_in; // 24 horas por defecto
    this.token_type = 'Bearer';
  }
}