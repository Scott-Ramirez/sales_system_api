import { ApiProperty } from '@nestjs/swagger';

export class ApiSuccessResponse {
  @ApiProperty({
    description: 'Mensaje de éxito',
    example: 'Operación completada exitosamente'
  })
  message: string;

  @ApiProperty({
    description: 'Código de estado HTTP',
    example: 200
  })
  statusCode: number;

  constructor(message: string, statusCode: number = 200) {
    this.message = message;
    this.statusCode = statusCode;
  }
}

export class ApiErrorResponse {
  @ApiProperty({
    description: 'Código de estado HTTP del error',
    example: 400
  })
  statusCode: number;

  @ApiProperty({
    description: 'Mensaje de error',
    example: 'Datos de entrada inválidos'
  })
  message: string;

  @ApiProperty({
    description: 'Tipo de error',
    example: 'Bad Request'
  })
  error: string;

  constructor(message: string, statusCode: number, error: string) {
    this.message = message;
    this.statusCode = statusCode;
    this.error = error;
  }
}