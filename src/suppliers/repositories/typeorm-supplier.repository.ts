import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Supplier } from '../entities/supplier.entity';
import {
  SupplierRepository,
  CreateSupplierData,
  UpdateSupplierData,
  SupplierFilters,
} from './supplier.repository.interface';

@Injectable()
export class TypeOrmSupplierRepository implements SupplierRepository {
  constructor(
    @InjectRepository(Supplier)
    private readonly supplierRepository: Repository<Supplier>,
  ) {}

  async findAll(filters?: SupplierFilters): Promise<Supplier[]> {
    const query = this.supplierRepository.createQueryBuilder('supplier');

    if (filters?.is_active !== undefined) {
      query.andWhere('supplier.is_active = :isActive', { isActive: filters.is_active });
    }

    if (filters?.search) {
      query.andWhere(
        '(supplier.name LIKE :search OR supplier.ruc LIKE :search OR supplier.email LIKE :search OR supplier.contact_person LIKE :search)',
        { search: `%${filters.search}%` }
      );
    }

    if (filters?.has_contact !== undefined) {
      if (filters.has_contact) {
        query.andWhere('(supplier.contact_person IS NOT NULL OR supplier.contact_phone IS NOT NULL)');
      } else {
        query.andWhere('supplier.contact_person IS NULL AND supplier.contact_phone IS NULL');
      }
    }

    if (filters?.created_by) {
      query.andWhere('supplier.created_by = :createdBy', { createdBy: filters.created_by });
    }

    query.orderBy('supplier.name', 'ASC');

    return await query.getMany();
  }

  async findById(id: number): Promise<Supplier | null> {
    return await this.supplierRepository.findOne({
      where: { id },
    });
  }

  async findByName(name: string): Promise<Supplier | null> {
    return await this.supplierRepository.findOne({
      where: { name },
    });
  }

  async findByRuc(ruc: string): Promise<Supplier | null> {
    return await this.supplierRepository.findOne({
      where: { ruc },
    });
  }

  async findByEmail(email: string): Promise<Supplier | null> {
    return await this.supplierRepository.findOne({
      where: { email },
    });
  }

  async create(supplierData: CreateSupplierData): Promise<Supplier> {
    const supplier = this.supplierRepository.create(supplierData);
    return await this.supplierRepository.save(supplier);
  }

  async update(id: number, supplierData: UpdateSupplierData): Promise<Supplier | null> {
    const updateData: any = { ...supplierData };
    await this.supplierRepository.update(id, updateData);
    return await this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.supplierRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async softDelete(id: number): Promise<boolean> {
    const result = await this.supplierRepository.update(id, { is_active: false });
    return (result.affected ?? 0) > 0;
  }

  async existsByName(name: string): Promise<boolean> {
    const count = await this.supplierRepository.count({
      where: { name },
    });
    return count > 0;
  }

  async existsByRuc(ruc: string): Promise<boolean> {
    const count = await this.supplierRepository.count({
      where: { ruc },
    });
    return count > 0;
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = await this.supplierRepository.count({
      where: { email },
    });
    return count > 0;
  }

  async countActive(): Promise<number> {
    return await this.supplierRepository.count({
      where: { is_active: true },
    });
  }

  async findActiveSuppliers(): Promise<Supplier[]> {
    return await this.supplierRepository.find({
      where: { is_active: true },
      order: { name: 'ASC' },
    });
  }
}