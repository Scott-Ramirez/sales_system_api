import { User, UserRole } from '../entities/user.entity';

export interface CreateUserData {
  username: string;
  email: string;
  password_hash: string;
  full_name: string;
  role?: UserRole;
  phone?: string;
  created_by?: number;
}

export interface UpdateUserData {
  username?: string;
  email?: string;
  full_name?: string;
  role?: UserRole;
  phone?: string;
  is_active?: boolean;
}

export interface UserFilters {
  role?: UserRole;
  is_active?: boolean;
  search?: string; // Buscar en username, email, full_name
  created_by?: number;
}

export interface UserRepository {
  findAll(filters?: UserFilters): Promise<User[]>;
  findById(id: number): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  create(userData: CreateUserData): Promise<User>;
  update(id: number, userData: UpdateUserData): Promise<User | null>;
  delete(id: number): Promise<boolean>;
  softDelete(id: number): Promise<boolean>;
  existsByUsername(username: string): Promise<boolean>;
  existsByEmail(email: string): Promise<boolean>;
  countByRole(role: UserRole): Promise<number>;
  findCreatedUsers(createdBy: number): Promise<User[]>;
}