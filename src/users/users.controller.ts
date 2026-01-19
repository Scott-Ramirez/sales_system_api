import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBearerAuth, 
  ApiParam,
  ApiQuery,
  ApiBody 
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../presentation/guards/roles.guard';
import { Roles } from '../presentation/decorators/roles.decorator';
import { CurrentUser } from '../presentation/decorators/current-user.decorator';
import { UserRole } from './entities/user.entity';

// DTOs
import {
  CreateUserDto,
  UpdateUserDto,
  ChangePasswordDto,
  AdminChangePasswordDto,
  UserFiltersDto,
  UserResponseDto,
} from './dto/user.dto';

// Use Cases
import { CreateUserUseCase, ConflictError as CreateConflictError } from './use-cases/create-user.use-case';
import {
  GetUsersUseCase,
  GetUserByIdUseCase,
  GetUserByUsernameUseCase,
  GetCreatedUsersUseCase,
  NotFoundError as GetNotFoundError,
} from './use-cases/get-users.use-case';
import {
  UpdateUserUseCase,
  DeleteUserUseCase,
  ChangePasswordUseCase,
  AdminChangePasswordUseCase,
  NotFoundError as UpdateNotFoundError,
  ConflictError as UpdateConflictError,
  UnauthorizedError as UpdateUnauthorizedError,
} from './use-cases/update-user.use-case';

@ApiTags('Users')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class UsersController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly getUsersUseCase: GetUsersUseCase,
    private readonly getUserByIdUseCase: GetUserByIdUseCase,
    private readonly getUserByUsernameUseCase: GetUserByUsernameUseCase,
    private readonly getCreatedUsersUseCase: GetCreatedUsersUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
    private readonly adminChangePasswordUseCase: AdminChangePasswordUseCase,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN)
  async getUsers(@Query() filters: UserFiltersDto): Promise<UserResponseDto[]> {
    const users = await this.getUsersUseCase.execute(filters);
    return users.map(user => user.toResponse());
  }

  @Get('profile')
  async getProfile(@CurrentUser() currentUser: any): Promise<UserResponseDto> {
    const user = await this.getUserByIdUseCase.execute(currentUser.sub);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return user.toResponse();
  }

  @Get('my-created-users')
  @Roles(UserRole.ADMIN)
  async getMyCreatedUsers(@CurrentUser() currentUser: any): Promise<UserResponseDto[]> {
    const users = await this.getCreatedUsersUseCase.execute(currentUser.sub);
    return users.map(user => user.toResponse());
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  async getUserById(@Param('id', ParseIntPipe) id: number): Promise<UserResponseDto> {
    const user = await this.getUserByIdUseCase.execute(id);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return user.toResponse();
  }

  @Post()
  @Roles(UserRole.ADMIN)
  async createUser(
    @Body() createUserDto: CreateUserDto,
    @CurrentUser() currentUser: any,
  ): Promise<UserResponseDto> {
    try {
      // Agregar el ID del usuario que está creando
      createUserDto.created_by = currentUser.sub;
      
      const user = await this.createUserUseCase.execute(createUserDto);
      return user.toResponse();
    } catch (error) {
      if (error instanceof CreateConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  async updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    try {
      const user = await this.updateUserUseCase.execute(id, updateUserDto);
      return user.toResponse();
    } catch (error) {
      if (error instanceof UpdateNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof UpdateConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Put(':id/toggle-status')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  async toggleUserStatus(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    try {
      const user = await this.getUserByIdUseCase.execute(id);
      if (!user) {
        throw new NotFoundException('Usuario no encontrado');
      }

      await this.updateUserUseCase.execute(id, { is_active: !user.is_active });
      
      return {
        message: `Usuario ${user.is_active ? 'desactivado' : 'activado'} exitosamente`,
      };
    } catch (error) {
      if (error instanceof UpdateNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

  @Put(':id/change-password')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  async adminChangePassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() adminChangePasswordDto: AdminChangePasswordDto,
  ): Promise<{ message: string }> {
    try {
      await this.adminChangePasswordUseCase.execute(id, adminChangePasswordDto);
      return { message: 'Contraseña actualizada exitosamente' };
    } catch (error) {
      if (error instanceof UpdateNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof UpdateConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Put('change-password')
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @Body() changePasswordDto: ChangePasswordDto,
    @CurrentUser() currentUser: any,
  ): Promise<{ message: string }> {
    try {
      await this.changePasswordUseCase.execute(currentUser.sub, changePasswordDto);
      return { message: 'Contraseña actualizada exitosamente' };
    } catch (error) {
      if (error instanceof UpdateNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof UpdateConflictError) {
        throw new ConflictException(error.message);
      }
      if (error instanceof UpdateUnauthorizedError) {
        throw new UnauthorizedException(error.message);
      }
      throw error;
    }
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async deleteUser(
    @Param('id', ParseIntPipe) id: number,
    @Query('permanent') permanent?: string,
  ): Promise<{ message: string }> {
    try {
      const isPermanent = permanent === 'true';
      await this.deleteUserUseCase.execute(id, !isPermanent);
      
      return {
        message: `Usuario ${isPermanent ? 'eliminado permanentemente' : 'desactivado'} exitosamente`,
      };
    } catch (error) {
      if (error instanceof UpdateNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }
}