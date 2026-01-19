import { Injectable, Inject } from '@nestjs/common';
import { SupplierRepository } from '../repositories/supplier.repository.interface';
import { SupplierFiltersDto } from '../dto/supplier.dto';
import { Supplier } from '../entities/supplier.entity';

@Injectable()
export class GetSuppliersUseCase {
  constructor(
    @Inject('SupplierRepository')
    private readonly supplierRepository: SupplierRepository,
  ) {}

  async execute(filters?: SupplierFiltersDto): Promise<Supplier[]> {
    return await this.supplierRepository.findAll(filters);
  }
}

@Injectable()
export class GetSupplierByIdUseCase {
  constructor(
    @Inject('SupplierRepository')
    private readonly supplierRepository: SupplierRepository,
  ) {}

  async execute(id: number): Promise<Supplier | null> {
    return await this.supplierRepository.findById(id);
  }
}

@Injectable()
export class GetSupplierByNameUseCase {
  constructor(
    @Inject('SupplierRepository')
    private readonly supplierRepository: SupplierRepository,
  ) {}

  async execute(name: string): Promise<Supplier | null> {
    return await this.supplierRepository.findByName(name);
  }
}

@Injectable()
export class GetActiveSupplierUseCase {
  constructor(
    @Inject('SupplierRepository')
    private readonly supplierRepository: SupplierRepository,
  ) {}

  async execute(): Promise<Supplier[]> {
    return await this.supplierRepository.findActiveSuppliers();
  }
}

@Injectable()
export class GetSupplierStatsUseCase {
  constructor(
    @Inject('SupplierRepository')
    private readonly supplierRepository: SupplierRepository,
  ) {}

  async execute(): Promise<{
    total: number;
    active: number;
    inactive: number;
  }> {
    const [total, active] = await Promise.all([
      this.supplierRepository.findAll(),
      this.supplierRepository.countActive(),
    ]);

    return {
      total: total.length,
      active,
      inactive: total.length - active,
    };
  }
}