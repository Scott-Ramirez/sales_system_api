import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '../infrastructure/database/user.entity';
import { UsersController } from './users.controller';
import { SimpleUserRepository } from './repositories/simple-user.repository';

// Use Cases
import { CreateUserUseCase } from './use-cases/create-user.use-case';
import {
  GetUsersUseCase,
  GetUserByIdUseCase,
  GetUserByUsernameUseCase,
  GetCreatedUsersUseCase,
} from './use-cases/get-users.use-case';
import {
  UpdateUserUseCase,
  DeleteUserUseCase,
  ChangePasswordUseCase,
  AdminChangePasswordUseCase,
} from './use-cases/update-user.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  controllers: [UsersController],
  providers: [
    SimpleUserRepository,
    // Use Cases
    CreateUserUseCase,
    GetUsersUseCase,
    GetUserByIdUseCase,
    GetUserByUsernameUseCase,
    GetCreatedUsersUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
    ChangePasswordUseCase,
    AdminChangePasswordUseCase,
  ],
  exports: [
    SimpleUserRepository,
    GetUserByIdUseCase,
    GetUserByUsernameUseCase,
  ],
})
export class UsersModule {}