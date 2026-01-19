import { Injectable, Inject } from '@nestjs/common';
import { CashRegister } from '../../../domain/entities/cash-register';
import { CashRegisterRepository, CashRegisterSummary } from '../../../domain/repositories/cash-register.repository';
import { CashMovement } from '../../../domain/entities/cash-register';
import { CashMovementRepository } from '../../../domain/repositories/cash-movement.repository';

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
    @Inject('CashRegisterRepository')
    private readonly cashRegisterRepository: CashRegisterRepository,
    @Inject('CashMovementRepository')
    private readonly cashMovementRepository: CashMovementRepository,
  ) {}

  async execute(cashRegisterId: number): Promise<CashRegisterAuditResponse> {
    // Obtener caja registradora
    const cashRegister = await this.cashRegisterRepository.findById(cashRegisterId);
    if (!cashRegister) {
      throw new Error('Caja registradora no encontrada');
    }

    // Obtener resumen
    const summary = await this.cashRegisterRepository.getSummary(cashRegisterId);

    // Obtener todos los movimientos
    const movements = await this.cashMovementRepository.findByCashRegister(cashRegisterId);

    // Calcular discrepancias
    const amountDifference = cashRegister.calculateDifference();
    const details: string[] = [];

    if (Math.abs(amountDifference) > 0.01) {
      details.push(`Diferencia de dinero: $${amountDifference.toFixed(2)}`);
    }

    // Verificar consistencia de movimientos
    const calculatedTotal = movements.reduce((total, movement) => {
      switch (movement.type) {
        case 'opening':
        case 'sale':
        case 'income':
        case 'deposit':
          return total + movement.amount;
        case 'expense':
        case 'withdrawal':
          return total - movement.amount;
        case 'closing':
          return total;
        default:
          return total;
      }
    }, 0);

    const expectedFromMovements = calculatedTotal;
    const movementDiscrepancy = Math.abs(expectedFromMovements - cashRegister.expectedAmount);
    
    if (movementDiscrepancy > 0.01) {
      details.push(`Inconsistencia en movimientos: diferencia de $${movementDiscrepancy.toFixed(2)}`);
    }

    return {
      cashRegister,
      summary,
      movements,
      discrepancies: {
        amountDifference,
        hasDiscrepancies: details.length > 0,
        details,
      },
    };
  }
}