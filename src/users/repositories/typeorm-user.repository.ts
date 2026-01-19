import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../entities/user.entity';
import {
  UserRepository,
  CreateUserData,
  UpdateUserData,
  UserFilters,
} from './user.repository.interface';

@Injectable()
export class TypeOrmUserRepository implements UserRepository {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findAll(filters?: UserFilters): Promise<User[]> {
    const query = this.userRepository.createQueryBuilder('user');

    if (filters?.role) {
      query.andWhere('user.role = :role', { role: filters.role });
    }

    if (filters?.is_active !== undefined) {
      query.andWhere('user.is_active = :isActive', { isActive: filters.is_active });
    }

    if (filters?.search) {
      query.andWhere(
        '(user.username LIKE :search OR user.email LIKE :search OR user.full_name LIKE :search)',
        { search: `%${filters.search}%` }
      );
    }

    if (filters?.created_by) {
      query.andWhere('user.created_by = :createdBy', { createdBy: filters.created_by });
    }

    query.orderBy('user.created_at', 'DESC');

    return await query.getMany();
  }

  async findById(id: number): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { id },
      relations: ['creator'],
    });
  }

  async findByUsername(username: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { username },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { email },
    });
  }

  async create(userData: CreateUserData): Promise<User> {
    const user = this.userRepository.create(userData);
    return await this.userRepository.save(user);
  }

  async update(id: number, userData: UpdateUserData): Promise<User | null> {
    const updateData: any = { ...userData };
    await this.userRepository.update(id, updateData);
    return await this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.userRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async softDelete(id: number): Promise<boolean> {
    const result = await this.userRepository.update(id, { is_active: false });
    return (result.affected ?? 0) > 0;
  }

  async existsByUsername(username: string): Promise<boolean> {
    const count = await this.userRepository.count({
      where: { username },
    });
    return count > 0;
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = await this.userRepository.count({
      where: { email },
    });
    return count > 0;
  }

  async countByRole(role: UserRole): Promise<number> {
    return await this.userRepository.count({
      where: { role, is_active: true },
    });
  }

  async findCreatedUsers(createdBy: number): Promise<User[]> {
    return await this.userRepository.find({
      where: { created_by: createdBy },
      order: { created_at: 'DESC' },
    });
  }
}