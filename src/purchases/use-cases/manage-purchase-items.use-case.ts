import { Injectable } from '@nestjs/common';
import { TypeOrmPurchaseRepository } from '../repositories/typeorm-purchase.repository';
import { CreatePurchaseItemDto, UpdatePurchaseItemDto } from '../dto/purchase.dto';
import { PurchaseItem } from '../entities/purchase-item.entity';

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
export class AddPurchaseItemUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(purchaseId: number, itemDto: CreatePurchaseItemDto): Promise<PurchaseItem> {
    const purchase = await this.purchaseRepository.findById(purchaseId);
    if (!purchase) {
      throw new NotFoundError('Orden de compra no encontrada');
    }

    if (!purchase.canBeModified()) {
      throw new ConflictError('No se pueden agregar items a esta orden de compra en su estado actual');
    }

    const processedItemDto = {
      ...itemDto,
      supplier_price: itemDto.supplier_price === null ? undefined : itemDto.supplier_price
    };
    return await this.purchaseRepository.addItem(purchaseId, processedItemDto);
  }
}

@Injectable()
export class UpdatePurchaseItemUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(itemId: number, itemDto: UpdatePurchaseItemDto): Promise<PurchaseItem> {
    const processedItemDto = {
      ...itemDto,
      supplier_price: itemDto.supplier_price === null ? undefined : itemDto.supplier_price
    };
    const updatedItem = await this.purchaseRepository.updateItem(itemId, processedItemDto);
    if (!updatedItem) {
      throw new NotFoundError('Item de compra no encontrado');
    }

    // Verificar que la compra puede ser modificada
    const purchase = await this.purchaseRepository.findById(updatedItem.purchase_id);
    if (purchase && !purchase.canBeModified()) {
      throw new ConflictError('No se pueden modificar items de esta orden de compra en su estado actual');
    }

    return updatedItem;
  }
}

@Injectable()
export class RemovePurchaseItemUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(itemId: number): Promise<boolean> {
    // Primero obtener el item para verificar la compra
    const item = await this.purchaseRepository.findById(itemId);
    if (!item) {
      // Intentamos obtener información del item directamente
      const deleted = await this.purchaseRepository.removeItem(itemId);
      if (!deleted) {
        throw new NotFoundError('Item de compra no encontrado');
      }
      return deleted;
    }

    // Verificar que la compra puede ser modificada
    const purchase = await this.purchaseRepository.findById(item.id); // Asumiendo que este método también busca por item
    if (purchase && !purchase.canBeModified()) {
      throw new ConflictError('No se pueden eliminar items de esta orden de compra en su estado actual');
    }

    return await this.purchaseRepository.removeItem(itemId);
  }
}