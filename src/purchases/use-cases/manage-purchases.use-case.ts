import { Injectable } from '@nestjs/common';
import { TypeOrmPurchaseRepository } from '../repositories/typeorm-purchase.repository';
import { UpdatePurchaseDto, ReceivePurchaseDto } from '../dto/purchase.dto';
import { Purchase, PurchaseStatus } from '../entities/purchase.entity';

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
export class UpdatePurchaseUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(id: number, updatePurchaseDto: UpdatePurchaseDto): Promise<Purchase> {
    const existingPurchase = await this.purchaseRepository.findById(id);
    if (!existingPurchase) {
      throw new NotFoundError('Orden de compra no encontrada');
    }

    if (!existingPurchase.canBeModified()) {
      throw new ConflictError('Esta orden de compra no puede ser modificada en su estado actual');
    }

    const updateData = {
      ...updatePurchaseDto,
      order_date: updatePurchaseDto.order_date ? new Date(updatePurchaseDto.order_date) : undefined,
      expected_date: updatePurchaseDto.expected_date ? new Date(updatePurchaseDto.expected_date) : undefined,
      received_date: updatePurchaseDto.received_date ? new Date(updatePurchaseDto.received_date) : undefined,
    };

    const updatedPurchase = await this.purchaseRepository.update(id, updateData);
    if (!updatedPurchase) {
      throw new NotFoundError('Error al actualizar la orden de compra');
    }

    return updatedPurchase;
  }
}

@Injectable()
export class ApprovePurchaseUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(id: number, userId: number): Promise<Purchase> {
    const purchase = await this.purchaseRepository.findById(id);
    if (!purchase) {
      throw new NotFoundError('Orden de compra no encontrada');
    }

    if (!purchase.isPending()) {
      throw new ConflictError('Solo se pueden aprobar órdenes pendientes');
    }

    const updatedPurchase = await this.purchaseRepository.update(id, {
      status: PurchaseStatus.APPROVED,
    });

    if (!updatedPurchase) {
      throw new NotFoundError('Error al aprobar la orden de compra');
    }

    return updatedPurchase;
  }
}

@Injectable()
export class SendPurchaseOrderUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(id: number, orderDate?: Date): Promise<Purchase> {
    const purchase = await this.purchaseRepository.findById(id);
    if (!purchase) {
      throw new NotFoundError('Orden de compra no encontrada');
    }

    if (!purchase.isApproved() && !purchase.isPending()) {
      throw new ConflictError('Solo se pueden enviar órdenes aprobadas o pendientes');
    }

    const updatedPurchase = await this.purchaseRepository.update(id, {
      status: PurchaseStatus.ORDERED,
      order_date: orderDate || new Date(),
    });

    if (!updatedPurchase) {
      throw new NotFoundError('Error al enviar la orden de compra');
    }

    return updatedPurchase;
  }
}

@Injectable()
export class ReceivePurchaseUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(id: number, receivePurchaseDto: ReceivePurchaseDto): Promise<Purchase> {
    const purchase = await this.purchaseRepository.findById(id);
    if (!purchase) {
      throw new NotFoundError('Orden de compra no encontrada');
    }

    if (!purchase.canBeReceived()) {
      throw new ConflictError('Esta orden de compra no puede ser recibida en su estado actual');
    }

    // Validar que todos los items existen
    const validItemIds = purchase.items.map(item => item.id);
    for (const receiveItem of receivePurchaseDto.items) {
      if (!validItemIds.includes(receiveItem.item_id)) {
        throw new ConflictError(`Item con ID ${receiveItem.item_id} no encontrado en esta orden`);
      }

      // Validar que la cantidad recibida no exceda la cantidad ordenada
      const originalItem = purchase.items.find(item => item.id === receiveItem.item_id);
      if (originalItem && receiveItem.received_quantity > Number(originalItem.quantity)) {
        throw new ConflictError(
          `La cantidad recibida (${receiveItem.received_quantity}) no puede exceder la cantidad ordenada (${originalItem.quantity}) para el producto ${originalItem.product_name}`
        );
      }
    }

    const updatedPurchase = await this.purchaseRepository.receiveItems(id, receivePurchaseDto.items);
    if (!updatedPurchase) {
      throw new NotFoundError('Error al recibir la orden de compra');
    }

    return updatedPurchase;
  }
}

@Injectable()
export class CancelPurchaseUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(id: number, reason?: string): Promise<Purchase> {
    const purchase = await this.purchaseRepository.findById(id);
    if (!purchase) {
      throw new NotFoundError('Orden de compra no encontrada');
    }

    if (!purchase.canBeCancelled()) {
      throw new ConflictError('Esta orden de compra no puede ser cancelada');
    }

    const updatedPurchase = await this.purchaseRepository.update(id, {
      status: PurchaseStatus.CANCELLED,
      notes: reason ? `${purchase.notes || ''}\nMotivo de cancelación: ${reason}`.trim() : purchase.notes,
    });

    if (!updatedPurchase) {
      throw new NotFoundError('Error al cancelar la orden de compra');
    }

    return updatedPurchase;
  }
}

@Injectable()
export class DeletePurchaseUseCase {
  constructor(
    private readonly purchaseRepository: TypeOrmPurchaseRepository,
  ) {}

  async execute(id: number): Promise<boolean> {
    const purchase = await this.purchaseRepository.findById(id);
    if (!purchase) {
      throw new NotFoundError('Orden de compra no encontrada');
    }

    if (!purchase.isPending()) {
      throw new ConflictError('Solo se pueden eliminar órdenes pendientes');
    }

    return await this.purchaseRepository.delete(id);
  }
}