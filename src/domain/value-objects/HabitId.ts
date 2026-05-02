import { DomainError } from '../errors/DomainError';

/**
 * HabitId — strongly typed identity value object.
 * Wraps a UUID string to prevent accidental mixing of raw strings.
 */
export class HabitId {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static create(value: string): HabitId {
    if (!value || value.trim().length === 0) {
      throw new DomainError('HabitId cannot be empty.');
    }
    // Basic UUID v4 format check
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(value)) {
      throw new DomainError(`"${value}" is not a valid HabitId (UUID v4 expected).`);
    }
    return new HabitId(value);
  }

  get value(): string {
    return this._value;
  }

  equals(other: HabitId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
