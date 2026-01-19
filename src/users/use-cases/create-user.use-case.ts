import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { SimpleUserRepository } from '../repositories/simple-user.repository';
import { CreateUserDto } from '../dto/user.dto';
import { User } from '../entities/user.entity';

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

@Injectable()
export class CreateUserUseCase {
  constructor(
    private readonly userRepository: SimpleUserRepository
  ) {}

  async execute(createUserDto: CreateUserDto): Promise<User> {
    // Verificar si el username ya existe
    if (await this.userRepository.existsByUsername(createUserDto.username)) {
      throw new ConflictError('El username ya está en uso');
    }

    // Verificar si el email ya existe
    if (await this.userRepository.existsByEmail(createUserDto.email)) {
      throw new ConflictError('El email ya está en uso');
    }

    // Hashear la contraseña
    const password_hash = await bcrypt.hash(createUserDto.password, 10);

    // Crear el usuario
    const userData = {
      username: createUserDto.username,
      email: createUserDto.email,
      password_hash,
      full_name: createUserDto.full_name,
      role: createUserDto.role,
      phone: createUserDto.phone,
      created_by: createUserDto.created_by,
    };

    return await this.userRepository.create(userData);
  }
}