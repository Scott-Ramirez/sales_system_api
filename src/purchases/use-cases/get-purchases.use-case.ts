import { Injectable } from '@nestjs/common';
import { TypeOrmPurchaseRepository } from '../repositories/typeorm-purchase.repository';
import { PurchaseFiltersDto } from '../dto/purchase.dto';
import { Purchase, PurchaseStatus } from '../entities/purchase.entity';

@Injectable()
export class GetPurchasesUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(filters?: PurchaseFiltersDto): Promise<Purchase[]> {
    const searchFilters = {
      ...filters,
      date_from: filters?.date_from ? new Date(filters.date_from) : undefined,
      date_to: filters?.date_to ? new Date(filters.date_to) : undefined,
    };

    return await this.purchaseRepository.findAll(searchFilters);
  }
}

@Injectable()
export class GetPurchaseByIdUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(id: number): Promise<Purchase | null> {
    return await this.purchaseRepository.findById(id);
  }
}

@Injectable()
export class GetPurchaseByNumberUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(purchaseNumber: string): Promise<Purchase | null> {
    return await this.purchaseRepository.findByPurchaseNumber(purchaseNumber);
  }
}

@Injectable()
export class GetPurchasesBySupplierUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(supplierId: number): Promise<Purchase[]> {
    return await this.purchaseRepository.findBySupplier(supplierId);
  }
}

@Injectable()
export class GetPurchasesByStatusUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(status: PurchaseStatus): Promise<Purchase[]> {
    return await this.purchaseRepository.findByStatus(status);
  }
}

@Injectable()
export class GetPendingPurchasesUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(): Promise<Purchase[]> {
    return await this.purchaseRepository.getPendingPurchases();
  }
}

@Injectable()
export class GetOverduePurchasesUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(): Promise<Purchase[]> {
    return await this.purchaseRepository.getOverduePurchases();
  }
}

@Injectable()
export class GetPurchaseStatsUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(): Promise<{
    total: number;
    pending: number;
    approved: number;
    ordered: number;
    received: number;
    cancelled: number;
    totalAmount: number;
    overdueCount: number;
  }> {
    const [
      allPurchases,
      pendingCount,
      approvedCount,
      orderedCount,
      receivedCount,
      cancelledCount,
      totalAmount,
      overduePurchases,
    ] = await Promise.all([
      this.purchaseRepository.findAll(),
      this.purchaseRepository.countByStatus(PurchaseStatus.PENDING),
      this.purchaseRepository.countByStatus(PurchaseStatus.APPROVED),
      this.purchaseRepository.countByStatus(PurchaseStatus.ORDERED),
      this.purchaseRepository.countByStatus(PurchaseStatus.RECEIVED),
      this.purchaseRepository.countByStatus(PurchaseStatus.CANCELLED),
      this.purchaseRepository.getTotalPurchaseAmount(),
      this.purchaseRepository.getOverduePurchases(),
    ]);

    return {
      total: allPurchases.length,
      pending: pendingCount,
      approved: approvedCount,
      ordered: orderedCount,
      received: receivedCount,
      cancelled: cancelledCount,
      totalAmount,
      overdueCount: overduePurchases.length,
    };
  }
}