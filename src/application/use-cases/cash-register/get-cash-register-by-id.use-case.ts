import { Injectable, Inject } from '@nestjs/common';
import { CashRegister } from '../../../domain/entities/cash-register';
import { CashRegisterRepository } from '../../../domain/repositories/cash-register.repository';

@Injectable()
export class GetCashRegisterByIdUseCase {
  constructor(
    @Inject('CashRegisterRepository')
    private readonly cashRegisterRepository: CashRegisterRepository,
  ) {}

  async execute(id: number): Promise<CashRegister> {
    const cashRegister = await this.cashRegisterRepository.findById(id);
    if (!cashRegister) {
      throw new Error('Caja registradora no encontrada');
    }
    return cashRegister;
  }
}