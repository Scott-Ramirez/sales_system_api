import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThan } from 'typeorm';
import { Purchase, PurchaseStatus } from '../entities/purchase.entity';
import { PurchaseItem } from '../entities/purchase-item.entity';
import {
  PurchaseRepository,
  CreatePurchaseData,
  UpdatePurchaseData,
  PurchaseFilters,
  CreatePurchaseItemData,
  ReceiveItemData,
} from './purchase.repository.interface';

@Injectable()
export class TypeOrmPurchaseRepository implements PurchaseRepository {
  constructor(
    @InjectRepository(Purchase)
    private readonly purchaseRepository: Repository<Purchase>,
    @InjectRepository(PurchaseItem)
    private readonly purchaseItemRepository: Repository<PurchaseItem>,
  ) {}

  async findAll(filters?: PurchaseFilters): Promise<Purchase[]> {
    const query = this.purchaseRepository.createQueryBuilder('purchase')
      .leftJoinAndSelect('purchase.supplier', 'supplier')
      .leftJoinAndSelect('purchase.items', 'items');

    if (filters?.status) {
      query.andWhere('purchase.status = :status', { status: filters.status });
    }

    if (filters?.supplier_id) {
      query.andWhere('purchase.supplier_id = :supplierId', { supplierId: filters.supplier_id });
    }

    if (filters?.created_by) {
      query.andWhere('purchase.created_by = :createdBy', { createdBy: filters.created_by });
    }

    if (filters?.date_from && filters?.date_to) {
      query.andWhere('purchase.created_at BETWEEN :dateFrom AND :dateTo', {
        dateFrom: filters.date_from,
        dateTo: filters.date_to,
      });
    }

    if (filters?.search) {
      query.andWhere(
        '(purchase.purchase_number LIKE :search OR purchase.notes LIKE :search)',
        { search: `%${filters.search}%` }
      );
    }

    query.orderBy('purchase.created_at', 'DESC');

    return await query.getMany();
  }

  async findById(id: number): Promise<Purchase | null> {
    return await this.purchaseRepository.findOne({
      where: { id },
      relations: ['supplier', 'items'],
    });
  }

  async findByPurchaseNumber(purchaseNumber: string): Promise<Purchase | null> {
    return await this.purchaseRepository.findOne({
      where: { purchase_number: purchaseNumber },
      relations: ['supplier', 'items'],
    });
  }

  async findBySupplier(supplierId: number): Promise<Purchase[]> {
    return await this.purchaseRepository.find({
      where: { supplier_id: supplierId },
      relations: ['supplier', 'items'],
      order: { created_at: 'DESC' },
    });
  }

  async findByStatus(status: PurchaseStatus): Promise<Purchase[]> {
    return await this.purchaseRepository.find({
      where: { status },
      relations: ['supplier', 'items'],
      order: { created_at: 'DESC' },
    });
  }

  async create(purchaseData: CreatePurchaseData): Promise<Purchase> {
    const purchase = this.purchaseRepository.create({
      purchase_number: purchaseData.purchase_number,
      supplier_id: purchaseData.supplier_id,
      order_date: purchaseData.order_date,
      expected_date: purchaseData.expected_date,
      notes: purchaseData.notes,
      created_by: purchaseData.created_by,
    });

    const savedPurchase = await this.purchaseRepository.save(purchase);

    // Crear items
    const items = purchaseData.items.map(itemData => 
      this.purchaseItemRepository.create({
        product_id: itemData.product_id,
        product_name: itemData.product_name,
        product_sku: itemData.product_sku,
        quantity: itemData.quantity,
        unit_price: itemData.unit_price,
        supplier_price: itemData.supplier_price ?? undefined,
        notes: itemData.notes,
        purchase_id: savedPurchase.id,
      })
    );

    savedPurchase.items = await this.purchaseItemRepository.save(items);
    
    // Calcular totales
    savedPurchase.calculateTotals();
    await this.purchaseRepository.save(savedPurchase);

    return await this.findById(savedPurchase.id) as Purchase;
  }

  async update(id: number, purchaseData: UpdatePurchaseData): Promise<Purchase | null> {
    await this.purchaseRepository.update(id, purchaseData as any);
    return await this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.purchaseRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async generatePurchaseNumber(): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    
    // Buscar el último número de compra del mes
    const lastPurchase = await this.purchaseRepository
      .createQueryBuilder('purchase')
      .where('purchase.purchase_number LIKE :prefix', { 
        prefix: `PO${year}${month}%` 
      })
      .orderBy('purchase.purchase_number', 'DESC')
      .getOne();

    let sequence = 1;
    if (lastPurchase) {
      const lastNumber = lastPurchase.purchase_number;
      const lastSequence = parseInt(lastNumber.slice(-4));
      sequence = lastSequence + 1;
    }

    return `PO${year}${month}${String(sequence).padStart(4, '0')}`;
  }

  async addItem(purchaseId: number, itemData: CreatePurchaseItemData): Promise<PurchaseItem> {
    const item = this.purchaseItemRepository.create({
      product_id: itemData.product_id,
      product_name: itemData.product_name,
      product_sku: itemData.product_sku,
      quantity: itemData.quantity,
      unit_price: itemData.unit_price,
      supplier_price: itemData.supplier_price ?? undefined,
      notes: itemData.notes,
      purchase_id: purchaseId,
    });

    const savedItem = await this.purchaseItemRepository.save(item);

    // Recalcular totales de la compra
    const purchase = await this.findById(purchaseId);
    if (purchase) {
      purchase.calculateTotals();
      await this.purchaseRepository.save(purchase);
    }

    return savedItem as PurchaseItem;
  }

  async updateItem(itemId: number, itemData: Partial<CreatePurchaseItemData>): Promise<PurchaseItem | null> {
    await this.purchaseItemRepository.update(itemId, itemData as any);
    
    const item = await this.purchaseItemRepository.findOne({
      where: { id: itemId },
    });

    if (item) {
      // Recalcular totales de la compra
      const purchase = await this.findById(item.purchase_id);
      if (purchase) {
        purchase.calculateTotals();
        await this.purchaseRepository.save(purchase);
      }
    }

    return item;
  }

  async removeItem(itemId: number): Promise<boolean> {
    const item = await this.purchaseItemRepository.findOne({
      where: { id: itemId },
    });

    if (!item) return false;

    const purchaseId = item.purchase_id;
    const result = await this.purchaseItemRepository.delete(itemId);
    
    if ((result.affected ?? 0) > 0) {
      // Recalcular totales de la compra
      const purchase = await this.findById(purchaseId);
      if (purchase) {
        purchase.calculateTotals();
        await this.purchaseRepository.save(purchase);
      }
    }

    return (result.affected ?? 0) > 0;
  }

  async receiveItems(purchaseId: number, items: ReceiveItemData[]): Promise<Purchase | null> {
    for (const itemData of items) {
      await this.purchaseItemRepository.update(itemData.item_id, {
        received_quantity: itemData.received_quantity,
      });
    }

    // Verificar si todos los items están completamente recibidos
    const purchase = await this.findById(purchaseId);
    if (purchase) {
      const allItemsReceived = purchase.items.every(item => 
        Number(item.received_quantity) >= Number(item.quantity)
      );

      if (allItemsReceived) {
        await this.update(purchaseId, { 
          status: PurchaseStatus.RECEIVED,
          received_date: new Date(),
        });
      }
    }

    return await this.findById(purchaseId);
  }

  async getPurchasesByDateRange(startDate: Date, endDate: Date): Promise<Purchase[]> {
    return await this.purchaseRepository.find({
      where: {
        created_at: Between(startDate, endDate),
      },
      relations: ['supplier', 'items'],
      order: { created_at: 'DESC' },
    });
  }

  async getTotalPurchaseAmount(filters?: PurchaseFilters): Promise<number> {
    const purchases = await this.findAll(filters);
    return purchases.reduce((total, purchase) => total + Number(purchase.total_amount), 0);
  }

  async countByStatus(status: PurchaseStatus): Promise<number> {
    return await this.purchaseRepository.count({
      where: { status },
    });
  }

  async getPendingPurchases(): Promise<Purchase[]> {
    return await this.findByStatus(PurchaseStatus.PENDING);
  }

  async getOverduePurchases(): Promise<Purchase[]> {
    const today = new Date();
    return await this.purchaseRepository.find({
      where: {
        status: PurchaseStatus.ORDERED,
        expected_date: LessThan(today),
      },
      relations: ['supplier', 'items'],
      order: { expected_date: 'ASC' },
    });
  }
}