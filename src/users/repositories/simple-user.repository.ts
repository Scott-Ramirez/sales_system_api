import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { User, UserRole } from '../entities/user.entity';
import { UserEntity } from '../../infrastructure/database/user.entity';

@Injectable()
export class SimpleUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
  ) {}

  async findAll(filters?: any): Promise<User[]> {
    if (!filters) {
      const entities = await this.userRepo.find();
      return entities.map(entity => this.toDomain(entity));
    }

    const query = this.userRepo.createQueryBuilder('user');

    if (filters.role) {
      query.andWhere('user.role = :role', { role: filters.role });
    }

    if (filters.is_active !== undefined) {
      query.andWhere('user.is_active = :isActive', { isActive: filters.is_active });
    }

    if (filters.search) {
      query.andWhere(
        '(user.username LIKE :search OR user.email LIKE :search OR user.full_name LIKE :search)',
        { search: `%${filters.search}%` }
      );
    }

    const entities = await query.orderBy('user.created_at', 'DESC').getMany();
    return entities.map(entity => this.toDomain(entity));
  }

  async findById(id: number): Promise<User | null> {
    const entity = await this.userRepo.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findByIdWithPassword(id: number): Promise<User | null> {
    const entity = await this.userRepo.findOne({ 
      where: { id },
      select: ['id', 'username', 'email', 'password_hash', 'full_name', 'role', 'phone', 'is_active', 'created_by', 'created_at', 'updated_at']
    });
    return entity ? this.toDomain(entity) : null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const entity = await this.userRepo.findOne({ 
      where: { username },
      select: ['id', 'username', 'email', 'password_hash', 'full_name', 'role', 'phone', 'is_active', 'created_by', 'created_at', 'updated_at']
    });
    return entity ? this.toDomain(entity) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const entity = await this.userRepo.findOne({ 
      where: { email },
      select: ['id', 'username', 'email', 'password_hash', 'full_name', 'role', 'phone', 'is_active', 'created_by', 'created_at', 'updated_at']
    });
    return entity ? this.toDomain(entity) : null;
  }

  async findByUsernameOrEmail(username: string, email: string): Promise<User | null> {
    const entity = await this.userRepo.findOne({ 
      where: [
        { username },
        { email }
      ],
      select: ['id', 'username', 'email', 'password_hash', 'full_name', 'role', 'phone', 'is_active', 'created_by', 'created_at', 'updated_at']
    });
    return entity ? this.toDomain(entity) : null;
  }

  async existsByUsername(username: string): Promise<boolean> {
    const count = await this.userRepo.count({ where: { username } });
    return count > 0;
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = await this.userRepo.count({ where: { email } });
    return count > 0;
  }

  async getCreatedUsers(createdBy: number): Promise<User[]> {
    const entities = await this.userRepo.find({ where: { created_by: createdBy } });
    return entities.map(entity => this.toDomain(entity));
  }

  async create(userData: Partial<User>): Promise<User> {
    const entityData = this.toEntity(userData as User);
    const user = this.userRepo.create(entityData);
    const savedEntity = await this.userRepo.save(user);
    return this.toDomain(savedEntity);
  }

  async update(id: number, updateData: Partial<User>): Promise<User | null> {
    // Crear objeto de actualización solo con las propiedades definidas
    const entityUpdateData: Partial<UserEntity> = {};
    
    if (updateData.username !== undefined) entityUpdateData.username = updateData.username;
    if (updateData.email !== undefined) entityUpdateData.email = updateData.email;
    if (updateData.password_hash !== undefined) entityUpdateData.password_hash = updateData.password_hash;
    if (updateData.full_name !== undefined) entityUpdateData.full_name = updateData.full_name;
    if (updateData.role !== undefined) entityUpdateData.role = updateData.role;
    if (updateData.phone !== undefined) entityUpdateData.phone = updateData.phone || null;
    if (updateData.is_active !== undefined) entityUpdateData.is_active = updateData.is_active;
    if (updateData.created_by !== undefined) entityUpdateData.created_by = updateData.created_by || null;

    // Verificar que hay al menos una propiedad para actualizar
    if (Object.keys(entityUpdateData).length === 0) {
      throw new Error('No se proporcionaron datos para actualizar');
    }

    await this.userRepo.update(id, entityUpdateData);
    return await this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.userRepo.delete(id);
    return result.affected ? result.affected > 0 : false;
  }

  async softDelete(id: number): Promise<boolean> {
    const result = await this.userRepo.softDelete(id);
    return result.affected ? result.affected > 0 : false;
  }

  // Métodos de conversión
  private toDomain(userEntity: UserEntity): User {
    return new User(
      userEntity.id,
      userEntity.username,
      userEntity.email,
      userEntity.password_hash,
      userEntity.full_name,
      userEntity.role,
      userEntity.phone || undefined,
      userEntity.is_active,
      userEntity.created_by || undefined,
      userEntity.created_at,
      userEntity.updated_at,
    );
  }

  private toEntity(user: User): Partial<UserEntity> {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      password_hash: user.password_hash,
      full_name: user.full_name,
      role: user.role,
      phone: user.phone || null,
      is_active: user.is_active,
      created_by: user.created_by || null,
    };
  }
}