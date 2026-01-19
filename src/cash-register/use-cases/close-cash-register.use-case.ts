import { Injectable } from '@nestjs/common';
import { CashRegisterService, CloseCashRegisterRequest } from '../services/cash-register.service';
import { CashRegister } from '../entities/cash-register.entity';

@Injectable()
export class CloseCashRegisterUseCase {
  constructor(
    private readonly cashRegisterService: CashRegisterService,
  ) {}

  async execute(request: CloseCashRegisterRequest): Promise<CashRegister> {
    return await this.cashRegisterService.closeCashRegister(request);
  }
}