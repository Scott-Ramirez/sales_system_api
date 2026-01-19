import { Category } from '../entities/category.entity';

export interface CategoryRepository {
  findAll(includeInactive?: boolean): Promise<Category[]>;
  findById(id: number): Promise<Category | null>;
  findByName(name: string): Promise<Category | null>;
  findByParentId(parent_id: number): Promise<Category[]>;
  findWithChildren(id: number): Promise<Category | null>;
  save(category: Omit<Category, 'id' | 'created_at' | 'updated_at'>): Promise<Category>;
  update(id: number, categoryData: Partial<Category>): Promise<Category | null>;
  delete(id: number): Promise<boolean>;
  hasProducts(id: number): Promise<boolean>;
  hasSubcategories(id: number): Promise<boolean>;
}