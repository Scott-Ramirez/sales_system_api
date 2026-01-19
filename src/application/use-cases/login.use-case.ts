import { Injectable, Inject } from '@nestjs/common';
import { PasswordService } from '../../domain/repositories/password.service.interface';
import { JwtService } from '../../domain/repositories/jwt.service.interface';
import { SimpleUserRepository } from '../../users/repositories/simple-user.repository';
import { LoginDto } from '../dtos/login.dto';
import { AuthResponseDto } from '../dtos/auth-response.dto';
import { PASSWORD_SERVICE, JWT_SERVICE } from '../../domain/tokens';

export class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly userRepository: SimpleUserRepository,
    @Inject(PASSWORD_SERVICE) private readonly passwordService: PasswordService,
    @Inject(JWT_SERVICE) private readonly jwtService: JwtService,
  ) {}

  async execute(loginDto: LoginDto): Promise<AuthResponseDto> {
    // Buscar usuario
    const user = await this.userRepository.findByUsername(loginDto.username);

    if (!user) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    if (!user.isActive()) {
      throw new UnauthorizedError('Usuario inactivo');
    }

    // Verificar contraseña
    const isPasswordValid = await this.passwordService.compare(
      loginDto.password,
      user.password_hash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    // Generar tokens
    const payload = { sub: user.id, username: user.username, role: user.role };
    const access_token = this.jwtService.sign(payload);
    const refresh_token = this.jwtService.sign(payload, '7d'); // Refresh token con 7 días

    return new AuthResponseDto(access_token, refresh_token);
  }
}