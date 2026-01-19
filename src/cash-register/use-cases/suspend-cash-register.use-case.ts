import { Injectable } from '@nestjs/common';
import { CashRegisterService } from '../services/cash-register.service';
import { CashRegister } from '../entities/cash-register.entity';

@Injectable()
export class SuspendCashRegisterUseCase {
  constructor(
    private readonly cashRegisterService: CashRegisterService,
  ) {}

  async execute(cashRegisterId: number, userId: number): Promise<CashRegister> {
    return await this.cashRegisterService.suspendCashRegister(cashRegisterId, userId);
  }
}