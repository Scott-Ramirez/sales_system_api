import { Injectable } from '@nestjs/common';
import { CashRegisterService, OpenCashRegisterRequest } from '../services/cash-register.service';
import { CashRegister } from '../entities/cash-register.entity';

@Injectable()
export class OpenCashRegisterUseCase {
  constructor(
    private readonly cashRegisterService: CashRegisterService,
  ) {}

  async execute(request: OpenCashRegisterRequest): Promise<CashRegister> {
    return await this.cashRegisterService.openCashRegister(request);
  }
}