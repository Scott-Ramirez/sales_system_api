export enum UserRole {
  ADMIN = 'admin',
  WORKER = 'worker',
}

export class User {
  constructor(
    public readonly id: number,
    public readonly username: string,
    public readonly email: string,
    public readonly password_hash: string,
    public readonly full_name: string,
    public readonly role: UserRole,
    public readonly phone?: string,
    public readonly is_active: boolean = true,
    public readonly created_by?: number,
    public readonly created_at?: Date,
    public readonly updated_at?: Date,
  ) {}

  static create(data: {
    username: string;
    email: string;
    password_hash: string;
    full_name: string;
    role?: UserRole;
    phone?: string;
    created_by?: number;
  }): Omit<User, 'id' | 'created_at' | 'updated_at'> {
    return new User(
      0, // ID será asignado por la base de datos
      data.username,
      data.email,
      data.password_hash,
      data.full_name,
      data.role || UserRole.WORKER,
      data.phone,
      true,
      data.created_by,
    );
  }

  isActive(): boolean {
    return this.is_active;
  }

  isAdmin(): boolean {
    return this.role === UserRole.ADMIN;
  }
}