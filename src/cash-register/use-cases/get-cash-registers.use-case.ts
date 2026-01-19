import { Injectable } from '@nestjs/common';
import { CashRegisterService } from '../services/cash-register.service';
import { CashRegister } from '../entities/cash-register.entity';

@Injectable()
export class GetCashRegistersUseCase {
  constructor(
    private readonly cashRegisterService: CashRegisterService,
  ) {}

  async execute(filters?: any, pagination?: any): Promise<CashRegister[]> {
    return await this.cashRegisterService.getCashRegisters(filters, pagination);
  }
}