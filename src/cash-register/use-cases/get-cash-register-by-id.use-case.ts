import { Injectable } from '@nestjs/common';
import { CashRegisterService } from '../services/cash-register.service';
import { CashRegister } from '../entities/cash-register.entity';

@Injectable()
export class GetCashRegisterByIdUseCase {
  constructor(
    private readonly cashRegisterService: CashRegisterService,
  ) {}

  async execute(id: number): Promise<CashRegister | null> {
    return await this.cashRegisterService.getCashRegisterById(id);
  }
}