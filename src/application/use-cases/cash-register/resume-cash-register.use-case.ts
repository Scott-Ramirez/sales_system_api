import { Injectable, Inject } from '@nestjs/common';
import { CashRegister } from '../../../domain/entities/cash-register';
import { CashRegisterRepository } from '../../../domain/repositories/cash-register.repository';

@Injectable()
export class ResumeCashRegisterUseCase {
  constructor(
    @Inject('CashRegisterRepository')
    private readonly cashRegisterRepository: CashRegisterRepository,
  ) {}

  async execute(cashRegisterId: number, userId: number): Promise<CashRegister> {
    const cashRegister = await this.cashRegisterRepository.findById(cashRegisterId);
    if (!cashRegister) {
      throw new Error('Caja registradora no encontrada');
    }

    if (cashRegister.userId !== userId) {
      throw new Error('No tienes permisos para reanudar esta caja registradora');
    }

    const resumed = cashRegister.resume();
    if (!resumed) {
      throw new Error('No se puede reanudar la caja registradora en su estado actual');
    }

    return await this.cashRegisterRepository.update(cashRegister);
  }
}