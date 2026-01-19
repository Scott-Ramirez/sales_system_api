import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { SimpleUserRepository } from '../repositories/simple-user.repository';
import { UpdateUserDto, ChangePasswordDto, AdminChangePasswordDto } from '../dto/user.dto';
import { User } from '../entities/user.entity';

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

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
export class UpdateUserUseCase {
  constructor(
    private readonly userRepository: SimpleUserRepository
  ) {}

  async execute(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      throw new NotFoundError('Usuario no encontrado');
    }

    // Verificar si el nuevo username ya existe (y no es del mismo usuario)
    if (updateUserDto.username && updateUserDto.username !== existingUser.username) {
      if (await this.userRepository.existsByUsername(updateUserDto.username)) {
        throw new ConflictError('El username ya está en uso');
      }
    }

    // Verificar si el nuevo email ya existe (y no es del mismo usuario)
    if (updateUserDto.email && updateUserDto.email !== existingUser.email) {
      if (await this.userRepository.existsByEmail(updateUserDto.email)) {
        throw new ConflictError('El email ya está en uso');
      }
    }

    const updatedUser = await this.userRepository.update(id, updateUserDto);
    if (!updatedUser) {
      throw new NotFoundError('Error al actualizar el usuario');
    }

    return updatedUser;
  }
}

@Injectable()
export class DeleteUserUseCase {
  constructor(
    private readonly userRepository: SimpleUserRepository
  ) {}

  async execute(id: number, softDelete: boolean = true): Promise<boolean> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('Usuario no encontrado');
    }

    if (softDelete) {
      return await this.userRepository.softDelete(id);
    } else {
      return await this.userRepository.delete(id);
    }
  }
}

@Injectable()
export class ChangePasswordUseCase {
  constructor(
    private readonly userRepository: SimpleUserRepository
  ) {}

  async execute(userId: number, changePasswordDto: ChangePasswordDto): Promise<boolean> {
    const user = await this.userRepository.findByIdWithPassword(userId);
    if (!user) {
      throw new NotFoundError('Usuario no encontrado');
    }

    // Verificar que las nuevas contraseñas coincidan
    if (changePasswordDto.new_password !== changePasswordDto.confirm_password) {
      throw new ConflictError('Las contraseñas no coinciden');
    }

    // Verificar contraseña actual
    const isCurrentPasswordValid = await bcrypt.compare(
      changePasswordDto.current_password,
      user.password_hash,
    );

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedError('Contraseña actual incorrecta');
    }

    // Hash de la nueva contraseña
    const newPasswordHash = await bcrypt.hash(changePasswordDto.new_password, 10);

    // Actualizar contraseña
    const updated = await this.userRepository.update(userId, {
      password_hash: newPasswordHash,
    });

    return !!updated;
  }
}

@Injectable()
export class AdminChangePasswordUseCase {
  constructor(
    private readonly userRepository: SimpleUserRepository
  ) {}

  async execute(userId: number, adminChangePasswordDto: AdminChangePasswordDto): Promise<boolean> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('Usuario no encontrado');
    }

    // Verificar que las contraseñas coincidan
    if (adminChangePasswordDto.new_password !== adminChangePasswordDto.confirm_password) {
      throw new ConflictError('Las contraseñas no coinciden');
    }

    // Hash de la nueva contraseña
    const newPasswordHash = await bcrypt.hash(adminChangePasswordDto.new_password, 10);

    // Actualizar contraseña
    const updated = await this.userRepository.update(userId, {
      password_hash: newPasswordHash,
    });

    return !!updated;
  }
}