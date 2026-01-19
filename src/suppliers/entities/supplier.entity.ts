import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

@Entity('suppliers')
export class Supplier {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 20, nullable: true })
  ruc?: string;

  @Column({ type: 'text', nullable: true })
  address?: string;

  @Column({ length: 20, nullable: true })
  phone?: string;

  @Column({ length: 100, nullable: true })
  email?: string;

  @Column({ length: 100, nullable: true })
  contact_person?: string;

  @Column({ length: 20, nullable: true })
  contact_phone?: string;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ default: true })
  is_active: boolean;

  @Column({ nullable: true })
  created_by?: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Métodos de utilidad
  isActive(): boolean {
    return this.is_active;
  }

  hasContact(): boolean {
    return !!(this.contact_person || this.contact_phone);
  }

  getContactInfo(): string {
    if (this.contact_person && this.contact_phone) {
      return `${this.contact_person} - ${this.contact_phone}`;
    }
    return this.contact_person || this.contact_phone || 'Sin contacto';
  }

  toResponse() {
    return {
      id: this.id,
      name: this.name,
      ruc: this.ruc,
      address: this.address,
      phone: this.phone,
      email: this.email,
      contact_person: this.contact_person,
      contact_phone: this.contact_phone,
      notes: this.notes,
      is_active: this.is_active,
      created_by: this.created_by,
      created_at: this.created_at,
      updated_at: this.updated_at,
    };
  }
}