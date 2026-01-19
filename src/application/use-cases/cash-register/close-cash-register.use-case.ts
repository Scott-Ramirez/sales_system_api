import { Injectable, Inject } from '@nestjs/common';
import { CashRegister, CashMovement, MovementType } from '../../../domain/entities/cash-register';
import { CashRegisterRepository } from '../../../domain/repositories/cash-register.repository';
import { CashMovementRepository } from '../../../domain/repositories/cash-movement.repository';

export interface CloseCashRegisterRequest {
  cashRegisterId: number;
  userId: number;
  actualAmount: number;
  notes?: string;
}

export interface CloseCashRegisterResponse {
  cashRegister: CashRegister;
  difference: number;
  summary: {
    openingAmount: number;
    totalSales: number;
    totalExpenses: number;
    totalWithdrawals: number;
    totalDeposits: number;
    expectedAmount: number;
    actualAmount: number;
  };
}

@Injectable()
export class CloseCashRegisterUseCase {
  constructor(
    @Inject('CashRegisterRepository')
    private readonly cashRegisterRepository: CashRegisterRepository,
    @Inject('CashMovementRepository')
    private readonly cashMovementRepository: CashMovementRepository,
  ) {}

  async execute(request: CloseCashRegisterRequest): Promise<CloseCashRegisterResponse> {
    // Buscar caja registradora
    const cashRegister = await this.cashRegisterRepository.findById(request.cashRegisterId);
    if (!cashRegister) {
      throw new Error('Caja registradora no encontrada');
    }

    // Verificar que la caja esté abierta
    if (!cashRegister.isOpen()) {
      throw new Error('La caja registradora no está abierta');
    }

    // Verificar que el usuario sea el dueño de la caja o sea administrador
    if (cashRegister.userId !== request.userId) {
      throw new Error('No tienes permisos para cerrar esta caja registradora');
    }

    // Cerrar la caja
    const closed = cashRegister.close(request.actualAmount, request.notes);
    if (!closed) {
      throw new Error('No se pudo cerrar la caja registradora');
    }

    // Guardar cambios
    const updatedCashRegister = await this.cashRegisterRepository.update(cashRegister);

    // Crear movimiento de cierre
    const difference = cashRegister.calculateDifference();
    const closingMovement = CashMovement.create(
      cashRegister.id!,
      MovementType.CLOSING,
      request.actualAmount,
      `Cierre de caja - Diferencia: $${difference.toFixed(2)} - ${request.notes || 'Sin observaciones'}`,
      request.userId,
    );

    await this.cashMovementRepository.create(closingMovement);

    const summary = {
      openingAmount: cashRegister.openingAmount,
      totalSales: cashRegister.totalSales,
      totalExpenses: cashRegister.totalExpenses,
      totalWithdrawals: cashRegister.totalWithdrawals,
      totalDeposits: cashRegister.totalDeposits,
      expectedAmount: cashRegister.expectedAmount,
      actualAmount: request.actualAmount,
    };

    return {
      cashRegister: updatedCashRegister,
      difference,
      summary,
    };
  }
}