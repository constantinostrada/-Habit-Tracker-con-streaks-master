import { DomainError } from '../errors/DomainError';

/**
 * HabitName — immutable value object ensuring the name is always valid.
 */
export class HabitName {
  static readonly MIN_LENGTH = 2;
  static readonly MAX_LENGTH = 100;

  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static create(raw: string): HabitName {
    const trimmed = raw?.trim() ?? '';

    if (trimmed.length < HabitName.MIN_LENGTH) {
      throw new DomainError(
        `Habit name must be at least ${HabitName.MIN_LENGTH} characters long.`,
      );
    }

    if (trimmed.length > HabitName.MAX_LENGTH) {
      throw new DomainError(
        `Habit name must not exceed ${HabitName.MAX_LENGTH} characters.`,
      );
    }

    return new HabitName(trimmed);
  }

  get value(): string {
    return this._value;
  }

  equals(other: HabitName): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
