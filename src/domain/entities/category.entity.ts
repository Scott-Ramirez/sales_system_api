export enum ProductUnit {
  UNIT = 'unit',
  LITER = 'liter',
  KG = 'kg',
  PACK = 'pack',
  BOX = 'box',
  BOTTLE = 'bottle',
}

export class Category {
  constructor(
    public readonly id: number,
    public readonly name: string,
    public readonly description: string | null,
    public readonly parent_id: number | null,
    public readonly icon: string | null,
    public readonly is_active: boolean,
    public readonly created_at: Date,
    public readonly updated_at: Date,
  ) {}

  static create(data: {
    name: string;
    description?: string;
    parent_id?: number;
    icon?: string;
  }) {
    return new Category(
      0,
      data.name,
      data.description || null,
      data.parent_id || null,
      data.icon || null,
      true,
      new Date(),
      new Date(),
    );
  }
}