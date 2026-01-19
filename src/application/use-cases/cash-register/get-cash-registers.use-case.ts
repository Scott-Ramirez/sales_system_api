import { Injectable, Inject } from '@nestjs/common';
import { CashRegister } from '../../../domain/entities/cash-register';
import { CashRegisterRepository, CashRegisterFilters, CashRegisterPagination } from '../../../domain/repositories/cash-register.repository';

@Injectable()
export class GetCashRegistersUseCase {
  constructor(
    @Inject('CashRegisterRepository')
    private readonly cashRegisterRepository: CashRegisterRepository,
  ) {}

  async execute(filters?: CashRegisterFilters, pagination?: CashRegisterPagination): Promise<{ cashRegisters: CashRegister[]; total: number }> {
    return await this.cashRegisterRepository.findAll(filters, pagination);
  }
}