import { Injectable, Inject } from '@nestjs/common';
import { CashRegister, CashMovement, MovementType } from '../../../domain/entities/cash-register';
import { CashRegisterRepository } from '../../../domain/repositories/cash-register.repository';
import { CashMovementRepository } from '../../../domain/repositories/cash-movement.repository';

export interface RecordCashMovementRequest {
  cashRegisterId: number;
  userId: number;
  type: MovementType;
  amount: number;
  description: string;
  reference?: string;
}

@Injectable()
export class RecordCashMovementUseCase {
  constructor(
    @Inject('CashRegisterRepository')
    private readonly cashRegisterRepository: CashRegisterRepository,
    @Inject('CashMovementRepository')
    private readonly cashMovementRepository: CashMovementRepository,
  ) {}

  async execute(request: RecordCashMovementRequest): Promise<{ movement: CashMovement; cashRegister: CashRegister }> {
    // Buscar caja registradora
    const cashRegister = await this.cashRegisterRepository.findById(request.cashRegisterId);
    if (!cashRegister) {
      throw new Error('Caja registradora no encontrada');
    }

    // Verificar que la caja esté abierta
    if (!cashRegister.isOpen()) {
      throw new Error('La caja registradora no está abierta');
    }

    // Verificar que el usuario tenga permisos
    if (cashRegister.userId !== request.userId) {
      throw new Error('No tienes permisos para registrar movimientos en esta caja');
    }

    // Validar el tipo de movimiento
    if (request.type === MovementType.OPENING || request.type === MovementType.CLOSING) {
      throw new Error('Este tipo de movimiento no se puede registrar manualmente');
    }

    // Crear el movimiento
    const movement = CashMovement.create(
      request.cashRegisterId,
      request.type,
      request.amount,
      request.description,
      request.userId,
      request.reference,
    );

    // Guardar el movimiento
    const savedMovement = await this.cashMovementRepository.create(movement);

    // Actualizar los totales de la caja registradora
    switch (request.type) {
      case MovementType.SALE:
      case MovementType.INCOME:
        cashRegister.recordSale(request.amount);
        break;
      case MovementType.EXPENSE:
        cashRegister.recordExpense(request.amount);
        break;
      case MovementType.WITHDRAWAL:
        cashRegister.recordWithdrawal(request.amount);
        break;
      case MovementType.DEPOSIT:
        cashRegister.recordDeposit(request.amount);
        break;
    }

    // Guardar cambios en la caja registradora
    const updatedCashRegister = await this.cashRegisterRepository.update(cashRegister);

    return {
      movement: savedMovement,
      cashRegister: updatedCashRegister,
    };
  }
}