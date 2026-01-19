import { Injectable, Inject } from '@nestjs/common';
import { TypeOrmPurchaseRepository } from '../repositories/typeorm-purchase.repository';
import { TypeOrmSupplierRepository } from '../../suppliers/repositories/typeorm-supplier.repository';
import { CreatePurchaseDto } from '../dto/purchase.dto';
import { Purchase } from '../entities/purchase.entity';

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
export class CreatePurchaseUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
    private readonly supplierRepository: TypeOrmSupplierRepository,
  ) {}

  async execute(createPurchaseDto: CreatePurchaseDto): Promise<Purchase> {
    // Verificar que el proveedor existe y está activo
    const supplier = await this.supplierRepository.findById(createPurchaseDto.supplier_id);
    if (!supplier) {
      throw new NotFoundError('Proveedor no encontrado');
    }

    if (!supplier.isActive()) {
      throw new ConflictError('El proveedor está inactivo');
    }

    // Verificar que hay items
    if (!createPurchaseDto.items || createPurchaseDto.items.length === 0) {
      throw new ConflictError('La orden de compra debe tener al menos un producto');
    }

    // Generar número de compra
    const purchase_number = await this.purchaseRepository.generatePurchaseNumber();

    const purchaseData = {
      purchase_number,
      supplier_id: createPurchaseDto.supplier_id,
      order_date: createPurchaseDto.order_date ? new Date(createPurchaseDto.order_date) : undefined,
      expected_date: createPurchaseDto.expected_date ? new Date(createPurchaseDto.expected_date) : undefined,
      notes: createPurchaseDto.notes,
      created_by: createPurchaseDto.created_by,
      items: createPurchaseDto.items.map(item => ({
        ...item,
        supplier_price: item.supplier_price === null ? undefined : item.supplier_price
      })),
    };

    return await this.purchaseRepository.create(purchaseData);
  }
}