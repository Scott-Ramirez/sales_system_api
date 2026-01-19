import { Injectable } from '@nestjs/common';
import { CashRegisterService } from '../services/cash-register.service';
import { CashRegister, CashMovement } from '../entities/cash-register.entity';
import { CashRegisterSummary } from '../interfaces/cash-register.interfaces';

export interface CashRegisterAuditResponse {
  cashRegister: CashRegister;
  summary: CashRegisterSummary;
  movements: CashMovement[];
  discrepancies: {
    amountDifference: number;
    hasDiscrepancies: boolean;
    details: string[];
  };
}

@Injectable()
export class GetCashRegisterAuditUseCase {
  constructor(
    private readonly cashRegisterService: CashRegisterService,
  ) {}

  async execute(cashRegisterId: number): Promise<CashRegisterAuditResponse> {
    return await this.cashRegisterService.getCashRegisterAudit(cashRegisterId);
  }
}