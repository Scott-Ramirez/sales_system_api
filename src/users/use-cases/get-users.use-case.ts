import { Injectable } from '@nestjs/common';
import { SimpleUserRepository } from '../repositories/simple-user.repository';
import { UserFiltersDto } from '../dto/user.dto';
import { User } from '../entities/user.entity';

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

@Injectable()
export class GetUsersUseCase {
  constructor(
    private readonly userRepository: SimpleUserRepository
  ) {}

  async execute(filters?: UserFiltersDto): Promise<User[]> {
    return await this.userRepository.findAll(filters);
  }
}

@Injectable()
export class GetUserByIdUseCase {
  constructor(
    private readonly userRepository: SimpleUserRepository
  ) {}

  async execute(id: number): Promise<User | null> {
    return await this.userRepository.findById(id);
  }
}

@Injectable()
export class GetUserByUsernameUseCase {
  constructor(
    private readonly userRepository: SimpleUserRepository
  ) {}

  async execute(username: string): Promise<User | null> {
    return await this.userRepository.findByUsername(username);
  }
}

@Injectable()
export class GetUserByEmailUseCase {
  constructor(
    private readonly userRepository: SimpleUserRepository
  ) {}

  async execute(email: string): Promise<User | null> {
    return await this.userRepository.findByEmail(email);
  }
}

@Injectable()
export class GetCreatedUsersUseCase {
  constructor(
    private readonly userRepository: SimpleUserRepository
  ) {}

  async execute(createdBy: number): Promise<User[]> {
    return await this.userRepository.getCreatedUsers(createdBy);
  }
}