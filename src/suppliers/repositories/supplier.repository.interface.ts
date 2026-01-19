import { Supplier } from '../entities/supplier.entity';

export interface CreateSupplierData {
  name: string;
  ruc?: string;
  address?: string;
  phone?: string;
  email?: string;
  contact_person?: string;
  contact_phone?: string;
  notes?: string;
  created_by?: number;
}

export interface UpdateSupplierData {
  name?: string;
  ruc?: string;
  address?: string;
  phone?: string;
  email?: string;
  contact_person?: string;
  contact_phone?: string;
  notes?: string;
  is_active?: boolean;
}

export interface SupplierFilters {
  is_active?: boolean;
  search?: string; // Buscar en name, ruc, email, contact_person
  has_contact?: boolean; // Filtrar solo proveedores con contacto
  created_by?: number;
}

export interface SupplierRepository {
  findAll(filters?: SupplierFilters): Promise<Supplier[]>;
  findById(id: number): Promise<Supplier | null>;
  findByName(name: string): Promise<Supplier | null>;
  findByRuc(ruc: string): Promise<Supplier | null>;
  findByEmail(email: string): Promise<Supplier | null>;
  create(supplierData: CreateSupplierData): Promise<Supplier>;
  update(id: number, supplierData: UpdateSupplierData): Promise<Supplier | null>;
  delete(id: number): Promise<boolean>;
  softDelete(id: number): Promise<boolean>;
  existsByName(name: string): Promise<boolean>;
  existsByRuc(ruc: string): Promise<boolean>;
  existsByEmail(email: string): Promise<boolean>;
  countActive(): Promise<number>;
  findActiveSuppliers(): Promise<Supplier[]>;
}