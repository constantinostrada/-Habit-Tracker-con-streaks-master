import { DomainError } from '../errors/DomainError';

/**
 * User entity — represents a registered habit-tracker user.
 * Kept intentionally lightweight; auth details live in infrastructure.
 */
export class User {
  private readonly _id: string;
  private _displayName: string;
  private _email: string;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(
    id: string,
    displayName: string,
    email: string,
    createdAt: Date,
    updatedAt: Date,
  ) {
    this._id = id;
    this._displayName = displayName;
    this._email = email;
    this._createdAt = createdAt;
    this._updatedAt = updatedAt;
  }

  static create(id: string, displayName: string, email: string): User {
    User.validateEmail(email);
    User.validateDisplayName(displayName);
    const now = new Date();
    return new User(id, displayName, email, now, now);
  }

  static reconstitute(
    id: string,
    displayName: string,
    email: string,
    createdAt: Date,
    updatedAt: Date,
  ): User {
    return new User(id, displayName, email, createdAt, updatedAt);
  }

  get id(): string {
    return this._id;
  }

  get displayName(): string {
    return this._displayName;
  }

  get email(): string {
    return this._email;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  updateDisplayName(name: string): void {
    User.validateDisplayName(name);
    this._displayName = name;
    this._updatedAt = new Date();
  }

  // ─── Invariant guards ─────────────────────────────────────────────────────

  private static validateEmail(email: string): void {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new DomainError(`Invalid email address: "${email}".`);
    }
  }

  private static validateDisplayName(name: string): void {
    if (!name || name.trim().length < 2) {
      throw new DomainError('Display name must be at least 2 characters long.');
    }
    if (name.trim().length > 64) {
      throw new DomainError('Display name must not exceed 64 characters.');
    }
  }
}
