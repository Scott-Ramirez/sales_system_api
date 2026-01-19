import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like, IsNull, Not } from 'typeorm';
import { Purchase, PurchaseStatus } from '../entities/purchase.entity';

export interface PurchaseFilters {
  status?: PurchaseStatus;
  supplier_id?: number;
  created_by?: number;
  date_from?: string;
  date_to?: string;
  search?: string;
}

@Injectable()
export class PurchasesRepository {
  constructor(
    @InjectRepository(Purchase)
    private readonly purchaseRepo: Repository<Purchase>,
  ) {}

  async create(purchaseData: Partial<Purchase>): Promise<Purchase> {
    const purchase = this.purchaseRepo.create(purchaseData);
    return await this.purchaseRepo.save(purchase);
  }

  async createComplete(purchaseData: {
    purchase_number: string;
    supplier_id: number;
    order_date?: Date;
    expected_date?: Date;
    notes?: string;
    created_by?: number;
    items: any[];
  }): Promise<Purchase> {
    const { items, ...purchaseInfo } = purchaseData;
    
    // Crear la compra básica
    const purchase = this.purchaseRepo.create({
      ...purchaseInfo,
      status: 'PENDING' as any,
      subtotal: 0,
      tax_amount: 0,
      total_amount: 0,
    });

    const savedPurchase = await this.purchaseRepo.save(purchase);
    
    // Los items se crearán por separado por el purchase items repository
    return await this.findById(savedPurchase.id) || savedPurchase;
  }

  async findById(id: number): Promise<Purchase | null> {
    return await this.purchaseRepo.findOne({
      where: { id },
      relations: ['supplier', 'items', 'createdBy', 'receivedBy'],
    });
  }

  async findByPurchaseNumber(purchase_number: string): Promise<Purchase | null> {
    return await this.purchaseRepo.findOne({
      where: { purchase_number },
      relations: ['supplier', 'items', 'createdBy', 'receivedBy'],
    });
  }

  async findAll(filters?: PurchaseFilters): Promise<Purchase[]> {
    const query = this.purchaseRepo.createQueryBuilder('purchase')
      .leftJoinAndSelect('purchase.supplier', 'supplier')
      .leftJoinAndSelect('purchase.items', 'items')
      .leftJoinAndSelect('purchase.createdBy', 'createdBy')
      .leftJoinAndSelect('purchase.receivedBy', 'receivedBy');

    if (filters) {
      if (filters.status) {
        query.andWhere('purchase.status = :status', { status: filters.status });
      }

      if (filters.supplier_id) {
        query.andWhere('purchase.supplier_id = :supplier_id', { 
          supplier_id: filters.supplier_id 
        });
      }

      if (filters.created_by) {
        query.andWhere('purchase.created_by = :created_by', { 
          created_by: filters.created_by 
        });
      }

      if (filters.date_from && filters.date_to) {
        query.andWhere('purchase.created_at BETWEEN :date_from AND :date_to', {
          date_from: new Date(filters.date_from),
          date_to: new Date(filters.date_to),
        });
      }

      if (filters.search) {
        query.andWhere('(purchase.purchase_number LIKE :search OR purchase.notes LIKE :search)', {
          search: `%${filters.search}%`,
        });
      }
    }

    return await query
      .orderBy('purchase.created_at', 'DESC')
      .getMany();
  }

  async findBySupplier(supplier_id: number): Promise<Purchase[]> {
    return await this.purchaseRepo.find({
      where: { supplier_id },
      relations: ['supplier', 'items', 'createdBy', 'receivedBy'],
      order: { created_at: 'DESC' },
    });
  }

  async findByStatus(status: PurchaseStatus): Promise<Purchase[]> {
    return await this.purchaseRepo.find({
      where: { status },
      relations: ['supplier', 'items', 'createdBy', 'receivedBy'],
      order: { created_at: 'DESC' },
    });
  }

  async findPending(): Promise<Purchase[]> {
    return await this.findByStatus(PurchaseStatus.PENDING);
  }

  async findOverdue(): Promise<Purchase[]> {
    const currentDate = new Date();
    
    return await this.purchaseRepo.find({
      where: [
        {
          status: PurchaseStatus.APPROVED,
          expected_date: Not(IsNull()) as any,
        },
        {
          status: PurchaseStatus.ORDERED,
          expected_date: Not(IsNull()) as any,
        },
      ],
      relations: ['supplier', 'items', 'createdBy', 'receivedBy'],
      order: { expected_date: 'ASC' },
    });
  }

  async getStatistics(): Promise<{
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
      total,
      pending,
      approved,
      ordered,
      received,
      cancelled,
      totalAmountResult,
      overduePurchases,
    ] = await Promise.all([
      this.purchaseRepo.count(),
      this.purchaseRepo.count({ where: { status: PurchaseStatus.PENDING } }),
      this.purchaseRepo.count({ where: { status: PurchaseStatus.APPROVED } }),
      this.purchaseRepo.count({ where: { status: PurchaseStatus.ORDERED } }),
      this.purchaseRepo.count({ where: { status: PurchaseStatus.RECEIVED } }),
      this.purchaseRepo.count({ where: { status: PurchaseStatus.CANCELLED } }),
      this.purchaseRepo
        .createQueryBuilder('purchase')
        .select('SUM(purchase.total_amount)', 'total')
        .where('purchase.status != :status', { status: PurchaseStatus.CANCELLED })
        .getRawOne(),
      this.findOverdue(),
    ]);

    return {
      total,
      pending,
      approved,
      ordered,
      received,
      cancelled,
      totalAmount: totalAmountResult?.total || 0,
      overdueCount: overduePurchases.length,
    };
  }

  async update(id: number, updateData: Partial<Purchase>): Promise<Purchase | null> {
    await this.purchaseRepo.update(id, updateData);
    return await this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.purchaseRepo.delete(id);
    return result.affected ? result.affected > 0 : false;
  }

  async existsByNumber(purchase_number: string): Promise<boolean> {
    const count = await this.purchaseRepo.count({
      where: { purchase_number },
    });
    return count > 0;
  }

  async getNextPurchaseNumber(): Promise<string> {
    const lastPurchase = await this.purchaseRepo.findOne({
      order: { id: 'DESC' },
    });

    if (!lastPurchase) {
      return 'PO-2024-001';
    }

    const lastNumber = lastPurchase.purchase_number;
    const numberMatch = lastNumber.match(/(\d+)$/);
    
    if (!numberMatch) {
      return 'PO-2024-001';
    }

    const nextNumber = parseInt(numberMatch[1]) + 1;
    const year = new Date().getFullYear();
    
    return `PO-${year}-${nextNumber.toString().padStart(3, '0')}`;
  }

  async generatePurchaseNumber(): Promise<string> {
    return await this.getNextPurchaseNumber();
  }
}