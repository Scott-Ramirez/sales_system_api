import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';

// Auth use cases
import { RegisterUseCase } from '../application/use-cases/register.use-case';
import { LoginUseCase } from '../application/use-cases/login.use-case';
import { ValidateUserUseCase } from '../application/use-cases/validate-user.use-case';
import { RefreshTokenUseCase } from '../application/use-cases/refresh-token.use-case';
import { GetProfileUseCase } from '../application/use-cases/get-profile.use-case';
import { ChangePasswordUseCase } from '../application/use-cases/change-password.use-case';
import { LogoutUseCase } from '../application/use-cases/logout.use-case';
// Presentation
import { AuthController } from '../presentation/controllers/auth.controller';
import { JwtStrategy } from '../presentation/strategies/jwt.strategy';

// Domain interfaces
import { PASSWORD_SERVICE, JWT_SERVICE } from '../domain/tokens';

// Infrastructure
import { BcryptPasswordService } from '../infrastructure/repositories/bcrypt-password.service';
import { NestJwtServiceAdapter } from '../infrastructure/repositories/nest-jwt.service';

// Users module
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    UsersModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'fallback-secret-key',
        signOptions: {
          expiresIn: '24h',
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    // Infrastructure implementations
    {
      provide: PASSWORD_SERVICE,
      useClass: BcryptPasswordService,
    },
    {
      provide: JWT_SERVICE,
      useClass: NestJwtServiceAdapter,
    },
    
    // Use cases
    RegisterUseCase,
    LoginUseCase,
    ValidateUserUseCase,
    RefreshTokenUseCase,
    GetProfileUseCase,
    ChangePasswordUseCase,
    LogoutUseCase,
    
    // Strategies
    JwtStrategy,
  ],
  exports: [JwtStrategy, PassportModule, ValidateUserUseCase],
})
export class AuthModule {}