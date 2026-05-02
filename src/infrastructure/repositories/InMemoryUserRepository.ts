import { User } from '../../domain/entities/User';
import type { IUserRepository } from '../../domain/repositories/IUserRepository';

interface SerializedUser {
  id: string;
  displayName: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export class InMemoryUserRepository implements IUserRepository {
  private readonly store = new Map<string, SerializedUser>();

  async save(user: User): Promise<void> {
    this.store.set(user.id, {
      id: user.id,
      displayName: user.displayName,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    });
  }

  async findById(id: string): Promise<User | null> {
    const raw = this.store.get(id);
    if (!raw) return null;
    return this.toDomain(raw);
  }

  async findByEmail(email: string): Promise<User | null> {
    for (const raw of this.store.values()) {
      if (raw.email === email) return this.toDomain(raw);
    }
    return null;
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }

  clear(): void {
    this.store.clear();
  }

  private toDomain(raw: SerializedUser): User {
    return User.reconstitute(
      raw.id,
      raw.displayName,
      raw.email,
      new Date(raw.createdAt),
      new Date(raw.updatedAt),
    );
  }
}
