import { 
  Controller, 
  Post, 
  Put,
  Get,
  Body, 
  HttpCode, 
  HttpStatus,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBearerAuth, 
  ApiBody 
} from '@nestjs/swagger';
import { RegisterUseCase, ConflictError } from '../../application/use-cases/register.use-case';
import { LoginUseCase, UnauthorizedError } from '../../application/use-cases/login.use-case';
import { RefreshTokenUseCase, UnauthorizedError as RefreshUnauthorizedError } from '../../application/use-cases/refresh-token.use-case';
import { GetProfileUseCase, NotFoundError as ProfileNotFoundError } from '../../application/use-cases/get-profile.use-case';
import { 
  ChangePasswordUseCase, 
  NotFoundError as ChangePasswordNotFoundError,
  UnauthorizedError as ChangePasswordUnauthorizedError,
  ConflictError as ChangePasswordConflictError 
} from '../../application/use-cases/change-password.use-case';
import { LogoutUseCase } from '../../application/use-cases/logout.use-case';
import { RegisterDto } from '../../application/dtos/register.dto';
import { LoginDto } from '../../application/dtos/login.dto';
import { RefreshTokenDto, ChangePasswordDto } from '../../application/dtos/auth-extra.dto';
import { AuthResponseDto } from '../../application/dtos/auth-response.dto';
import { UserResponseDto } from '../../application/dtos/user-response.dto';
import { Public } from '../decorators/public.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly getProfileUseCase: GetProfileUseCase,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
    private readonly logoutUseCase: LogoutUseCase,
  ) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Registrar nuevo usuario', description: 'Crea una nueva cuenta de usuario en el sistema' })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Usuario registrado exitosamente',
    type: AuthResponseDto 
  })
  @ApiResponse({ 
    status: 409, 
    description: 'El usuario ya existe' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Datos de entrada inválidos' 
  })
  async register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto> {
    try {
      return await this.registerUseCase.execute(registerDto);
    } catch (error) {
      if (error instanceof ConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión', description: 'Autentica un usuario y retorna un token de acceso' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Login exitoso',
    type: AuthResponseDto 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Credenciales inválidas' 
  })
  async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    try {
      return await this.loginUseCase.execute(loginDto);
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        throw new UnauthorizedException(error.message);
      }
      throw error;
    }
  }

  @Public()
  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Renovar token', description: 'Genera un nuevo token de acceso usando el refresh token' })
  @ApiBody({ type: RefreshTokenDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Token renovado exitosamente',
    schema: {
      type: 'object',
      properties: {
        access_token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
      }
    }
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Refresh token inválido o expirado' 
  })
  async refreshToken(@Body() refreshTokenDto: RefreshTokenDto): Promise<{ access_token: string }> {
    try {
      return await this.refreshTokenUseCase.execute(refreshTokenDto.refresh_token);
    } catch (error) {
      if (error instanceof RefreshUnauthorizedError) {
        throw new UnauthorizedException(error.message);
      }
      throw error;
    }
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Obtener perfil', description: 'Obtiene la información del perfil del usuario autenticado' })
  @ApiResponse({ 
    status: 200, 
    description: 'Perfil obtenido exitosamente',
    type: UserResponseDto 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Token de autenticación requerido' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Usuario no encontrado' 
  })
  async getProfile(@CurrentUser() currentUser: any): Promise<UserResponseDto> {
    try {
      const user = await this.getProfileUseCase.execute(currentUser.sub);
      return user.toResponse();
    } catch (error) {
      if (error instanceof ProfileNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

  @Put('change-password')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Cambiar contraseña', description: 'Permite al usuario cambiar su contraseña actual' })
  @ApiBody({ type: ChangePasswordDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Contraseña actualizada exitosamente',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Contraseña actualizada exitosamente' }
      }
    }
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Contraseña actual incorrecta o token inválido' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Usuario no encontrado' 
  })
  async changePassword(
    @Body() changePasswordDto: ChangePasswordDto,
    @CurrentUser() currentUser: any,
  ): Promise<{ message: string }> {
    try {
      await this.changePasswordUseCase.execute(currentUser.id, changePasswordDto);
      return { message: 'Contraseña actualizada exitosamente' };
    } catch (error) {
      if (error instanceof ChangePasswordNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof ChangePasswordUnauthorizedError) {
        throw new UnauthorizedException(error.message);
      }
      if (error instanceof ChangePasswordConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Cerrar sesión', description: 'Cierra la sesión del usuario autenticado' })
  @ApiResponse({ 
    status: 200, 
    description: 'Sesión cerrada exitosamente',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Sesión cerrada exitosamente' }
      }
    }
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Token de autenticación requerido' 
  })
  async logout(@CurrentUser() currentUser: any): Promise<{ message: string }> {
    return await this.logoutUseCase.execute(currentUser.sub);
  }
}