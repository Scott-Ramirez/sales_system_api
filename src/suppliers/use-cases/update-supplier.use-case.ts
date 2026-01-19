import { Injectable, Inject } from '@nestjs/common';
import { SupplierRepository } from '../repositories/supplier.repository.interface';
import { UpdateSupplierDto } from '../dto/supplier.dto';
import { Supplier } from '../entities/supplier.entity';

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

@Injectable()
export class UpdateSupplierUseCase {
  constructor(
    @Inject('SupplierRepository')
    private readonly supplierRepository: SupplierRepository,
  ) {}

  async execute(id: number, updateSupplierDto: UpdateSupplierDto): Promise<Supplier> {
    const existingSupplier = await this.supplierRepository.findById(id);
    if (!existingSupplier) {
      throw new NotFoundError('Proveedor no encontrado');
    }

    // Verificar si el nuevo nombre ya existe (y no es del mismo proveedor)
    if (updateSupplierDto.name && updateSupplierDto.name !== existingSupplier.name) {
      if (await this.supplierRepository.existsByName(updateSupplierDto.name)) {
        throw new ConflictError('Ya existe un proveedor con este nombre');
      }
    }

    // Verificar si el nuevo RUC ya existe (y no es del mismo proveedor)
    if (updateSupplierDto.ruc && updateSupplierDto.ruc !== existingSupplier.ruc) {
      if (await this.supplierRepository.existsByRuc(updateSupplierDto.ruc)) {
        throw new ConflictError('Ya existe un proveedor con este RUC');
      }
    }

    // Verificar si el nuevo email ya existe (y no es del mismo proveedor)
    if (updateSupplierDto.email && updateSupplierDto.email !== existingSupplier.email) {
      if (await this.supplierRepository.existsByEmail(updateSupplierDto.email)) {
        throw new ConflictError('Ya existe un proveedor con este email');
      }
    }

    const updatedSupplier = await this.supplierRepository.update(id, updateSupplierDto);
    if (!updatedSupplier) {
      throw new NotFoundError('Error al actualizar el proveedor');
    }

    return updatedSupplier;
  }
}

@Injectable()
export class DeleteSupplierUseCase {
  constructor(
    @Inject('SupplierRepository')
    private readonly supplierRepository: SupplierRepository,
  ) {}

  async execute(id: number, softDelete: boolean = true): Promise<boolean> {
    const supplier = await this.supplierRepository.findById(id);
    if (!supplier) {
      throw new NotFoundError('Proveedor no encontrado');
    }

    if (softDelete) {
      return await this.supplierRepository.softDelete(id);
    } else {
      return await this.supplierRepository.delete(id);
    }
  }
}

@Injectable()
export class ToggleSupplierStatusUseCase {
  constructor(
    @Inject('SupplierRepository')
    private readonly supplierRepository: SupplierRepository,
  ) {}

  async execute(id: number): Promise<Supplier> {
    const supplier = await this.supplierRepository.findById(id);
    if (!supplier) {
      throw new NotFoundError('Proveedor no encontrado');
    }

    const updatedSupplier = await this.supplierRepository.update(id, {
      is_active: !supplier.is_active,
    });

    if (!updatedSupplier) {
      throw new NotFoundError('Error al cambiar estado del proveedor');
    }

    return updatedSupplier;
  }
}