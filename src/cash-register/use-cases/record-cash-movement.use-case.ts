import { Injectable } from '@nestjs/common';
import { CashRegisterService, CashMovementRequest } from '../services/cash-register.service';
import { CashMovement } from '../entities/cash-register.entity';

@Injectable()
export class RecordCashMovementUseCase {
  constructor(
    private readonly cashRegisterService: CashRegisterService,
  ) {}

  async execute(request: CashMovementRequest): Promise<CashMovement> {
    return await this.cashRegisterService.recordCashMovement(request);
  }
}