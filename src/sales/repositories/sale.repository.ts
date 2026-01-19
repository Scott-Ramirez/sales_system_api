import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import {
  SaleRepository,
  SaleFilters,
  SalePagination,
  SaleSummary,
  TopProduct,
} from '../../domain/repositories/sale.repository';
import { Sale, SaleStatus } from '../../domain/entities/sale';
import { SaleEntity } from '../../infrastructure/database/sale.entity';

@Injectable()
export class TypeOrmSaleRepository implements SaleRepository {
  constructor(
    @InjectRepository(SaleEntity)
    private readonly saleEntityRepository: Repository<SaleEntity>,
  ) {}

  async create(sale: Sale): Promise<Sale> {
    // For now, we'll create a simple implementation that works with existing schema
    // This is a temporary implementation until we align the schemas
    const saleEntity = new SaleEntity();
    saleEntity.sale_number = sale.saleNumber;
    saleEntity.cash_register_id = 1; // Default cash register
    saleEntity.user_id = sale.userId;
    saleEntity.subtotal = sale.subtotal;
    saleEntity.tax = sale.taxAmount;
    saleEntity.discount = sale.discountAmount;
    saleEntity.total = sale.totalAmount;
    saleEntity.payment_method = sale.paymentMethod as any;
    (saleEntity as any).customer_name = sale.customerName || null;
    (saleEntity as any).customer_email = sale.customerEmail || null;
    saleEntity.status = sale.status as any;
    (saleEntity as any).notes = sale.notes || null;
    
    const savedEntity = await this.saleEntityRepository.save(saleEntity);
    return this.toDomain(savedEntity);
  }

  async update(sale: Sale): Promise<Sale> {
    if (!sale.id) {
      throw new Error('Sale ID is required for update');
    }
    
    await this.saleEntityRepository.update(sale.id, {
      subtotal: sale.subtotal,
      tax: sale.taxAmount,
      discount: sale.discountAmount,
      total: sale.totalAmount,
      payment_method: sale.paymentMethod as any,
      customer_name: sale.customerName || undefined,
      customer_email: sale.customerEmail || undefined,
      status: sale.status as any,
      notes: sale.notes || undefined,
    });
    
    const updatedEntity = await this.saleEntityRepository.findOne({ where: { id: sale.id } });
    return this.toDomain(updatedEntity!);
  }

  async findById(id: number): Promise<Sale | null> {
    const saleEntity = await this.saleEntityRepository.findOne({
      where: { id },
      relations: ['items', 'user'],
    });
    return saleEntity ? this.toDomain(saleEntity) : null;
  }

  async findBySaleNumber(saleNumber: string): Promise<Sale | null> {
    const saleEntity = await this.saleEntityRepository.findOne({
      where: { sale_number: saleNumber },
      relations: ['items', 'user'],
    });
    return saleEntity ? this.toDomain(saleEntity) : null;
  }

  async findAll(
    filters?: SaleFilters,
    pagination?: SalePagination,
  ): Promise<{ sales: Sale[]; total: number }> {
    const queryBuilder = this.saleEntityRepository
      .createQueryBuilder('sale')
      .leftJoinAndSelect('sale.items', 'items')
      .leftJoinAndSelect('sale.user', 'user');

    // Apply filters
    if (filters) {
      if (filters.startDate && filters.endDate) {
        queryBuilder.andWhere('sale.created_at BETWEEN :startDate AND :endDate', {
          startDate: filters.startDate,
          endDate: filters.endDate,
        });
      }

      if (filters.status) {
        queryBuilder.andWhere('sale.status = :status', { status: filters.status });
      }

      if (filters.userId) {
        queryBuilder.andWhere('sale.user_id = :userId', { userId: filters.userId });
      }

      if (filters.customerName) {
        queryBuilder.andWhere('sale.customer_name LIKE :customerName', {
          customerName: `%${filters.customerName}%`,
        });
      }

      if (filters.saleNumber) {
        queryBuilder.andWhere('sale.sale_number LIKE :saleNumber', {
          saleNumber: `%${filters.saleNumber}%`,
        });
      }

      if (filters.paymentMethod) {
        queryBuilder.andWhere('sale.payment_method = :paymentMethod', {
          paymentMethod: filters.paymentMethod,
        });
      }

      if (filters.minAmount) {
        queryBuilder.andWhere('sale.total >= :minAmount', { minAmount: filters.minAmount });
      }

      if (filters.maxAmount) {
        queryBuilder.andWhere('sale.total <= :maxAmount', { maxAmount: filters.maxAmount });
      }
    }

    // Apply pagination
    if (pagination) {
      const offset = (pagination.page - 1) * pagination.limit;
      queryBuilder.skip(offset).take(pagination.limit);
    }

    queryBuilder.orderBy('sale.created_at', 'DESC');

    const [saleEntities, total] = await queryBuilder.getManyAndCount();
    const sales = saleEntities.map(entity => this.toDomain(entity));

    return { sales, total };
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.saleEntityRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<Sale[]> {
    const saleEntities = await this.saleEntityRepository.find({
      where: {
        created_at: Between(startDate, endDate),
      },
      relations: ['items', 'user'],
      order: { created_at: 'DESC' },
    });
    return saleEntities.map(entity => this.toDomain(entity));
  }

  async findByCustomer(customerId: number): Promise<Sale[]> {
    const saleEntities = await this.saleEntityRepository.find({
      where: { customer_document: customerId.toString() },
      relations: ['items', 'user'],
      order: { created_at: 'DESC' },
    });
    return saleEntities.map(entity => this.toDomain(entity));
  }

  async findByUser(userId: number): Promise<Sale[]> {
    const saleEntities = await this.saleEntityRepository.find({
      where: { user_id: userId },
      relations: ['items', 'user'],
      order: { created_at: 'DESC' },
    });
    return saleEntities.map(entity => this.toDomain(entity));
  }

  async getSalesSummary(startDate?: Date, endDate?: Date): Promise<SaleSummary> {
    const queryBuilder = this.saleEntityRepository.createQueryBuilder('sale');

    if (startDate && endDate) {
      queryBuilder.where('sale.created_at BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    }

    const sales = await queryBuilder.getMany();

    const totalSales = sales.length;
    const totalAmount = sales.reduce((sum, sale) => sum + Number(sale.total), 0);
    const completedSales = sales.filter(sale => sale.status === SaleStatus.COMPLETED).length;
    const cancelledSales = sales.filter(sale => sale.status === SaleStatus.CANCELLED).length;
    const refundedSales = sales.filter(sale => sale.status === SaleStatus.REFUNDED).length;
    const averageAmount = totalSales > 0 ? totalAmount / totalSales : 0;

    return {
      totalSales,
      totalAmount,
      completedSales,
      cancelledSales,
      refundedSales,
      averageAmount,
    };
  }

  // Simplified implementations for remaining methods
  async getTopProducts(startDate?: Date, endDate?: Date, limit = 10): Promise<TopProduct[]> {
    // TODO: Implement based on actual sale_items structure
    return [];
  }

  async getDailySales(date: Date): Promise<Sale[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.findByDateRange(startOfDay, endOfDay);
  }

  async getMonthlySales(year: number, month: number): Promise<Sale[]> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    return this.findByDateRange(startDate, endDate);
  }

  async getSalesReport(filters?: SaleFilters): Promise<Sale[]> {
    const { sales } = await this.findAll(filters);
    return sales;
  }

  async getProductSalesReport(
    productId: number,
    startDate?: Date,
    endDate?: Date,
  ): Promise<Sale[]> {
    // TODO: Implement based on actual sale_items structure
    return [];
  }

  async getUserSalesReport(
    userId: number,
    startDate?: Date,
    endDate?: Date,
  ): Promise<Sale[]> {
    return this.findByUser(userId);
  }

  // Helper methods
  private toDomain(entity: SaleEntity): Sale {
    // Create a simplified mapping for now
    return Sale.create(
      entity.user_id,
      entity.customer_document ? parseInt(entity.customer_document) : undefined,
      entity.customer_name || undefined,
      entity.customer_email || undefined,
      entity.notes || undefined,
    );
  }
}