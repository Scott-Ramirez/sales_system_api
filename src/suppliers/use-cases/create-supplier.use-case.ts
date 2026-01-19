import { Injectable, Inject } from '@nestjs/common';
import { SupplierRepository } from '../repositories/supplier.repository.interface';
import { CreateSupplierDto } from '../dto/supplier.dto';
import { Supplier } from '../entities/supplier.entity';

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

@Injectable()
export class CreateSupplierUseCase {
  constructor(
    @Inject('SupplierRepository')
    private readonly supplierRepository: SupplierRepository,
  ) {}

  async execute(createSupplierDto: CreateSupplierDto): Promise<Supplier> {
    // Verificar si el nombre ya existe
    if (await this.supplierRepository.existsByName(createSupplierDto.name)) {
      throw new ConflictError('Ya existe un proveedor con este nombre');
    }

    // Verificar si el RUC ya existe (si se proporciona)
    if (createSupplierDto.ruc && await this.supplierRepository.existsByRuc(createSupplierDto.ruc)) {
      throw new ConflictError('Ya existe un proveedor con este RUC');
    }

    // Verificar si el email ya existe (si se proporciona)
    if (createSupplierDto.email && await this.supplierRepository.existsByEmail(createSupplierDto.email)) {
      throw new ConflictError('Ya existe un proveedor con este email');
    }

    const supplierData = {
      name: createSupplierDto.name,
      ruc: createSupplierDto.ruc,
      address: createSupplierDto.address,
      phone: createSupplierDto.phone,
      email: createSupplierDto.email,
      contact_person: createSupplierDto.contact_person,
      contact_phone: createSupplierDto.contact_phone,
      notes: createSupplierDto.notes,
      created_by: createSupplierDto.created_by,
    };

    return await this.supplierRepository.create(supplierData);
  }
}