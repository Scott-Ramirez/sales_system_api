import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRepository } from '../../domain/repositories/user.repository.interface';
import { User } from '../../domain/entities/user.entity';
import { UserEntity } from '../database/user.entity';

@Injectable()
export class TypeOrmUserRepository implements UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userEntityRepository: Repository<UserEntity>,
  ) {}

  async findById(id: number): Promise<User | null> {
    const userEntity = await this.userEntityRepository.findOne({
      where: { id },
    });

    if (!userEntity) {
      return null;
    }

    return this.toDomain(userEntity);
  }

  async findByIdWithPassword(id: number): Promise<User | null> {
    const userEntity = await this.userEntityRepository.findOne({
      where: { id },
      select: ['id', 'username', 'email', 'password_hash', 'full_name', 'role', 'phone', 'is_active', 'created_by', 'created_at', 'updated_at'],
    });

    if (!userEntity) {
      return null;
    }

    return this.toDomain(userEntity);
  }

  async findByUsername(username: string): Promise<User | null> {
    const userEntity = await this.userEntityRepository.findOne({
      where: { username },
      select: ['id', 'username', 'email', 'password_hash', 'full_name', 'role', 'phone', 'is_active', 'created_by', 'created_at', 'updated_at'],
    });

    if (!userEntity) {
      return null;
    }

    return this.toDomain(userEntity);
  }

  async findByEmail(email: string): Promise<User | null> {
    const userEntity = await this.userEntityRepository.findOne({
      where: { email },
      select: ['id', 'username', 'email', 'password_hash', 'full_name', 'role', 'phone', 'is_active', 'created_by', 'created_at', 'updated_at'],
    });

    if (!userEntity) {
      return null;
    }

    return this.toDomain(userEntity);
  }

  async findByUsernameOrEmail(username: string, email: string): Promise<User | null> {
    const userEntity = await this.userEntityRepository.findOne({
      where: [{ username }, { email }],
      select: ['id', 'username', 'email', 'password_hash', 'full_name', 'role', 'phone', 'is_active', 'created_by', 'created_at', 'updated_at'],
    });

    if (!userEntity) {
      return null;
    }

    return this.toDomain(userEntity);
  }

  async save(user: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<User> {
    const userEntity = this.userEntityRepository.create({
      username: user.username,
      email: user.email,
      password_hash: user.password_hash,
      full_name: user.full_name,
      role: user.role,
      phone: user.phone,
      is_active: user.is_active,
      created_by: user.created_by,
    });

    const savedEntity = await this.userEntityRepository.save(userEntity);
    return this.toDomain(savedEntity);
  }

  async update(id: number, userData: Partial<User>): Promise<User | null> {
    // Crear objeto de actualización solo con las propiedades definidas
    const entityUpdateData: Partial<UserEntity> = {};
    
    if (userData.username !== undefined) entityUpdateData.username = userData.username;
    if (userData.email !== undefined) entityUpdateData.email = userData.email;
    if (userData.password_hash !== undefined) entityUpdateData.password_hash = userData.password_hash;
    if (userData.full_name !== undefined) entityUpdateData.full_name = userData.full_name;
    if (userData.role !== undefined) entityUpdateData.role = userData.role;
    if (userData.phone !== undefined) entityUpdateData.phone = userData.phone || null;
    if (userData.is_active !== undefined) entityUpdateData.is_active = userData.is_active;
    if (userData.created_by !== undefined) entityUpdateData.created_by = userData.created_by || null;

    const result = await this.userEntityRepository.update(id, entityUpdateData);
    
    if (result.affected === 0) {
      return null;
    }

    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.userEntityRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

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
}