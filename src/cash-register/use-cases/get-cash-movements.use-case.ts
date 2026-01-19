import { Injectable } from '@nestjs/common';
import { CashRegisterService } from '../services/cash-register.service';
import { CashMovement } from '../entities/cash-register.entity';

@Injectable()
export class GetCashMovementsUseCase {
  constructor(
    private readonly cashRegisterService: CashRegisterService,
  ) {}

  async execute(cashRegisterId: number): Promise<CashMovement[]> {
    return await this.cashRegisterService.getCashMovements(cashRegisterId);
  }
}