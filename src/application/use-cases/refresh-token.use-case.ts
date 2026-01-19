import { Injectable, Inject } from '@nestjs/common';
import { JwtService } from '../../domain/repositories/jwt.service.interface';
import { JWT_SERVICE } from '../../domain/tokens';

export class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    @Inject(JWT_SERVICE) private readonly jwtService: JwtService,
  ) {}

  async execute(refreshToken: string): Promise<{ access_token: string }> {
    try {
      // Verificar y decodificar el refresh token
      const decoded = this.jwtService.verify(refreshToken);
      
      // Crear un nuevo access token
      const payload = { 
        sub: decoded.sub, 
        username: decoded.username, 
        role: decoded.role 
      };
      
      const access_token = this.jwtService.sign(payload);
      
      return { access_token };
    } catch (error) {
      throw new UnauthorizedError('Token de refresco inválido');
    }
  }
}