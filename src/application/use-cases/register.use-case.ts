import { Injectable, Inject } from '@nestjs/common';
import { PasswordService } from '../../domain/repositories/password.service.interface';
import { JwtService } from '../../domain/repositories/jwt.service.interface';
import { User, UserRole } from '../../users/entities/user.entity';
import { SimpleUserRepository } from '../../users/repositories/simple-user.repository';
import { RegisterDto } from '../dtos/register.dto';
import { AuthResponseDto } from '../dtos/auth-response.dto';
import { PASSWORD_SERVICE, JWT_SERVICE } from '../../domain/tokens';

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

export class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

@Injectable()
export class RegisterUseCase {
  constructor(
    private readonly userRepository: SimpleUserRepository,
    @Inject(PASSWORD_SERVICE) private readonly passwordService: PasswordService,
    @Inject(JWT_SERVICE) private readonly jwtService: JwtService,
  ) {}

  async execute(registerDto: RegisterDto): Promise<AuthResponseDto> {
    // Verificar si el usuario ya existe por username
    const existingUserByUsername = await this.userRepository.findByUsername(registerDto.username);
    if (existingUserByUsername) {
      throw new ConflictError('El username ya está en uso');
    }

    // Verificar si el usuario ya existe por email
    const existingUserByEmail = await this.userRepository.findByEmail(registerDto.email);
    if (existingUserByEmail) {
      throw new ConflictError('El email ya está en uso');
    }

    // Hash de la contraseña
    const password_hash = await this.passwordService.hash(registerDto.password);

    // Crear el usuario
    const userData = {
      username: registerDto.username,
      email: registerDto.email,
      password_hash,
      full_name: registerDto.full_name,
      phone: registerDto.phone,
      role: UserRole.WORKER, // Por defecto worker
    };

    const user = await this.userRepository.create(userData);

    // Generar tokens
    const payload = { sub: user.id, username: user.username, role: user.role };
    const access_token = this.jwtService.sign(payload);
    const refresh_token = this.jwtService.sign(payload, '7d'); // Refresh token con 7 días

    return new AuthResponseDto(access_token, refresh_token);
  }
}