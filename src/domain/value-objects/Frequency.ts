import { DomainError } from '../errors/DomainError';

export type FrequencyType = 'daily' | 'weekly' | 'custom';

export interface FrequencyProps {
  type: FrequencyType;
  /** For 'custom': ISO day numbers (0 = Sunday … 6 = Saturday). */
  daysOfWeek?: number[];
}

/**
 * Frequency — describes how often a habit should be performed.
 *
 * - daily:  every day
 * - weekly: once per week (any day)
 * - custom: specific days of the week
 */
export class Frequency {
  private readonly _type: FrequencyType;
  private readonly _daysOfWeek: ReadonlyArray<number>;

  private constructor(type: FrequencyType, daysOfWeek: number[]) {
    this._type = type;
    this._daysOfWeek = Object.freeze([...daysOfWeek]);
  }

  static daily(): Frequency {
    return new Frequency('daily', []);
  }

  static weekly(): Frequency {
    return new Frequency('weekly', []);
  }

  static custom(daysOfWeek: number[]): Frequency {
    if (!daysOfWeek || daysOfWeek.length === 0) {
      throw new DomainError('Custom frequency requires at least one day of the week.');
    }
    const invalid = daysOfWeek.filter((d) => d < 0 || d > 6);
    if (invalid.length > 0) {
      throw new DomainError(
        `Invalid day values: ${invalid.join(', ')}. Expected 0 (Sunday) to 6 (Saturday).`,
      );
    }
    return new Frequency('custom', [...new Set(daysOfWeek)].sort());
  }

  static reconstitute(props: FrequencyProps): Frequency {
    switch (props.type) {
      case 'daily':
        return Frequency.daily();
      case 'weekly':
        return Frequency.weekly();
      case 'custom':
        return Frequency.custom(props.daysOfWeek ?? []);
      default:
        throw new DomainError(`Unknown frequency type: "${String(props.type)}".`);
    }
  }

  get type(): FrequencyType {
    return this._type;
  }

  get daysOfWeek(): ReadonlyArray<number> {
    return this._daysOfWeek;
  }

  /** Returns true if the habit is due on the given date. */
  isDueOn(date: Date): boolean {
    const dayOfWeek = date.getDay(); // 0 = Sunday

    switch (this._type) {
      case 'daily':
        return true;
      case 'weekly':
        return dayOfWeek === 1; // Monday by convention
      case 'custom':
        return this._daysOfWeek.includes(dayOfWeek);
    }
  }

  /** Returns the expected period length (days) to determine if streak is broken. */
  periodDays(): number {
    switch (this._type) {
      case 'daily':
        return 1;
      case 'weekly':
        return 7;
      case 'custom':
        return 1;
    }
  }

  equals(other: Frequency): boolean {
    if (this._type !== other._type) return false;
    if (this._daysOfWeek.length !== other._daysOfWeek.length) return false;
    return this._daysOfWeek.every((d, i) => d === other._daysOfWeek[i]);
  }

  toProps(): FrequencyProps {
    return {
      type: this._type,
      daysOfWeek: [...this._daysOfWeek],
    };
  }
}
