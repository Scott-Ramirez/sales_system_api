import { Injectable } from '@nestjs/common';
import { SimpleUserRepository } from '../../users/repositories/simple-user.repository';
import { User } from '../../users/entities/user.entity';

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

@Injectable()
export class GetProfileUseCase {
  constructor(
    private readonly userRepository: SimpleUserRepository,
  ) {}

  async execute(userId: number): Promise<User> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundError('Usuario no encontrado');
    }

    if (!user.isActive()) {
      throw new NotFoundError('Usuario inactivo');
    }

    return user;
  }
}