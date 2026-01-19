import { Injectable, Inject } from '@nestjs/common';
import { CashRegister, CashRegisterStatus, CashMovement, MovementType } from '../../../domain/entities/cash-register';
import { CashRegisterRepository } from '../../../domain/repositories/cash-register.repository';
import { CashMovementRepository } from '../../../domain/repositories/cash-movement.repository';

export interface OpenCashRegisterRequest {
  name: string;
  location: string;
  userId: number;
  openingAmount: number;
  notes?: string;
}

@Injectable()
export class OpenCashRegisterUseCase {
  constructor(
    @Inject('CashRegisterRepository')
    private readonly cashRegisterRepository: CashRegisterRepository,
    @Inject('CashMovementRepository')
    private readonly cashMovementRepository: CashMovementRepository,
  ) {}

  async execute(request: OpenCashRegisterRequest): Promise<CashRegister> {
    // Verificar que no haya una caja abierta por el usuario
    const activeCashRegister = await this.cashRegisterRepository.findActiveByUser(request.userId);
    if (activeCashRegister) {
      throw new Error('El usuario ya tiene una caja registradora activa');
    }

    // Crear nueva caja registradora
    const cashRegister = CashRegister.create(
      request.name,
      request.location,
      request.userId,
      request.openingAmount,
    );

    // Abrir la caja
    cashRegister.open(request.openingAmount);
    
    // Guardar caja registradora
    const savedCashRegister = await this.cashRegisterRepository.create(cashRegister);

    // Crear movimiento de apertura
    const openingMovement = CashMovement.create(
      savedCashRegister.id!,
      MovementType.OPENING,
      request.openingAmount,
      `Apertura de caja - ${request.notes || 'Sin observaciones'}`,
      request.userId,
    );

    await this.cashMovementRepository.create(openingMovement);

    return savedCashRegister;
  }
}