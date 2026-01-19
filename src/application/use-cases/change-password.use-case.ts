import { Injectable, Inject } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { SimpleUserRepository } from '../../users/repositories/simple-user.repository';
import { PasswordService } from '../../domain/repositories/password.service.interface';
import { PASSWORD_SERVICE } from '../../domain/tokens';
import { ChangePasswordDto } from '../dtos/auth-extra.dto';

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

@Injectable()
export class ChangePasswordUseCase {
  constructor(
    private readonly userRepository: SimpleUserRepository,
    @Inject(PASSWORD_SERVICE) private readonly passwordService: PasswordService,
  ) {}

  async execute(userId: number, changePasswordDto: ChangePasswordDto): Promise<boolean> {
    const user = await this.userRepository.findByIdWithPassword(userId);
    
    if (!user) {
      throw new NotFoundError('Usuario no encontrado');
    }

    if (!user.isActive()) {
      throw new NotFoundError('Usuario inactivo');
    }

    // Verificar que las nuevas contraseñas coincidan
    if (changePasswordDto.new_password !== changePasswordDto.confirm_password) {
      throw new ConflictError('Las contraseñas nuevas no coinciden');
    }

    // Verificar contraseña actual
    const isCurrentPasswordValid = await this.passwordService.compare(
      changePasswordDto.current_password,
      user.password_hash,
    );

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedError('Contraseña actual incorrecta');
    }

    // Hash de la nueva contraseña
    const newPasswordHash = await this.passwordService.hash(changePasswordDto.new_password);

    if (!newPasswordHash) {
      throw new Error('Error al generar hash de la nueva contraseña');
    }

    // Actualizar contraseña
    await this.userRepository.update(userId, {
      password_hash: newPasswordHash,
    });

    return true;
  }
}