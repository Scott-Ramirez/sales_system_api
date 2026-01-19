import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PasswordService } from '../../domain/repositories/password.service.interface';

@Injectable()
export class BcryptPasswordService implements PasswordService {
  private readonly saltRounds = 10;

  async hash(password: string): Promise<string> {
    return bcrypt.hash(password, this.saltRounds);
  }

  async compare(password: string, hash: string): Promise<boolean> {
    if (!password || !hash) {
      throw new Error('La contraseña y el hash son requeridos');
    }
    return bcrypt.compare(password, hash);
  }
}