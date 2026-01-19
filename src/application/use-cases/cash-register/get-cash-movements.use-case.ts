import { Injectable, Inject } from '@nestjs/common';
import { CashMovement } from '../../../domain/entities/cash-register';
import { CashMovementRepository, CashMovementFilters, CashMovementPagination } from '../../../domain/repositories/cash-movement.repository';

@Injectable()
export class GetCashMovementsUseCase {
  constructor(
    @Inject('CashMovementRepository')
    private readonly cashMovementRepository: CashMovementRepository,
  ) {}

  async execute(filters?: CashMovementFilters, pagination?: CashMovementPagination): Promise<{ movements: CashMovement[]; total: number }> {
    return await this.cashMovementRepository.findAll(filters, pagination);
  }
}