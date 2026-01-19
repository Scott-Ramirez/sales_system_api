import { Injectable } from '@nestjs/common';
import { JwtService as NestJwtService } from '@nestjs/jwt';
import { JwtService } from '../../domain/repositories/jwt.service.interface';

@Injectable()
export class NestJwtServiceAdapter implements JwtService {
  constructor(private readonly nestJwtService: NestJwtService) {}

  sign(payload: any, expiresIn?: string): string {
    if (expiresIn) {
      return this.nestJwtService.sign(payload, { expiresIn: expiresIn as any });
    }
    return this.nestJwtService.sign(payload);
  }

  verify(token: string): any {
    return this.nestJwtService.verify(token);
  }
}