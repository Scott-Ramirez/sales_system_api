import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PurchaseItem } from '../entities/purchase-item.entity';

@Injectable()
export class PurchaseItemsRepository {
  constructor(
    @InjectRepository(PurchaseItem)
    private readonly purchaseItemRepo: Repository<PurchaseItem>,
  ) {}

  async create(itemData: Partial<PurchaseItem>): Promise<PurchaseItem> {
    const item = this.purchaseItemRepo.create(itemData);
    return await this.purchaseItemRepo.save(item);
  }

  async findById(id: number): Promise<PurchaseItem | null> {
    return await this.purchaseItemRepo.findOne({
      where: { id },
      relations: ['purchase'],
    });
  }

  async findByPurchase(purchase_id: number): Promise<PurchaseItem[]> {
    return await this.purchaseItemRepo.find({
      where: { purchase_id },
      relations: ['purchase'],
      order: { id: 'ASC' },
    });
  }

  async findByPurchaseAndProduct(
    purchase_id: number,
    product_id: number,
  ): Promise<PurchaseItem | null> {
    return await this.purchaseItemRepo.findOne({
      where: { 
        purchase_id,
        product_id,
      },
      relations: ['purchase'],
    });
  }

  async update(id: number, updateData: Partial<PurchaseItem>): Promise<PurchaseItem | null> {
    await this.purchaseItemRepo.update(id, updateData);
    return await this.findById(id);
  }

  async updateReceived(id: number, received_quantity: number): Promise<PurchaseItem | null> {
    const item = await this.findById(id);
    if (!item) {
      return null;
    }

    const newReceivedQuantity = Math.min(received_quantity, item.quantity);
    
    await this.purchaseItemRepo.update(id, {
      received_quantity: newReceivedQuantity,
    });

    return await this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.purchaseItemRepo.delete(id);
    return result.affected ? result.affected > 0 : false;
  }

  async deleteByPurchase(purchase_id: number): Promise<boolean> {
    const result = await this.purchaseItemRepo.delete({ purchase_id });
    return result.affected ? result.affected > 0 : false;
  }

  async getTotalsByPurchase(purchase_id: number): Promise<{
    subtotal: number;
    total_items: number;
    pending_items: number;
    received_items: number;
  }> {
    const items = await this.findByPurchase(purchase_id);

    const subtotal = items.reduce((total, item) => total + item.getTotalPrice(), 0);
    const total_items = items.length;
    const received_items = items.filter(item => item.isFullyReceived()).length;
    const pending_items = total_items - received_items;

    return {
      subtotal,
      total_items,
      pending_items,
      received_items,
    };
  }

  async updatePurchaseTotals(purchase_id: number): Promise<void> {
    const totals = await this.getTotalsByPurchase(purchase_id);
    
    // Note: This would typically update the Purchase entity
    // but since we're in the items repository, we'll let the service handle this
  }
}