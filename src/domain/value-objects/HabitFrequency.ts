import { DomainError } from '../errors/DomainError';

export type FrequencyType = 'daily' | 'weekly_count' | 'specific_days';

/**
 * HabitFrequency — value object describing how often a habit must be performed.
 *
 * - daily:          every day (no target needed)
 * - weekly_count:   N times per week, where N is a number 1–7
 * - specific_days:  specific days of the week as an array of 0–6 (0 = Sunday)
 *
 * Validates that the combination of frequencyType + frequencyTarget is coherent.
 */
export class HabitFrequency {
  private readonly _type: FrequencyType;
  private readonly _target: number | ReadonlyArray<number>;

  private constructor(type: FrequencyType, target: number | number[]) {
    this._type = type;
    this._target =
      Array.isArray(target) ? Object.freeze([...target]) : target;
  }

  // ─── Factory methods ──────────────────────────────────────────────────────

  static daily(): HabitFrequency {
    return new HabitFrequency('daily', 0);
  }

  /**
   * N times per week — target must be an integer between 1 and 7.
   */
  static weeklyCount(count: number): HabitFrequency {
    if (!Number.isInteger(count) || count < 1 || count > 7) {
      throw new DomainError(
        `weekly_count target must be an integer between 1 and 7. Received: ${count}.`,
      );
    }
    return new HabitFrequency('weekly_count', count);
  }

  /**
   * Specific days of the week — target must be a non-empty array of day
   * numbers between 0 (Sunday) and 6 (Saturday).
   */
  static specificDays(days: number[]): HabitFrequency {
    if (!Array.isArray(days) || days.length === 0) {
      throw new DomainError('specific_days target must be a non-empty array of day numbers.');
    }
    const invalid = days.filter((d) => !Number.isInteger(d) || d < 0 || d > 6);
    if (invalid.length > 0) {
      throw new DomainError(
        `Invalid day values: ${invalid.join(', ')}. Expected integers 0 (Sunday) to 6 (Saturday).`,
      );
    }
    const sorted = [...new Set(days)].sort((a, b) => a - b);
    return new HabitFrequency('specific_days', sorted);
  }

  /**
   * Reconstitute from raw persistence data.
   */
  static reconstitute(type: FrequencyType, target: number | number[]): HabitFrequency {
    switch (type) {
      case 'daily':
        return HabitFrequency.daily();
      case 'weekly_count':
        return HabitFrequency.weeklyCount(target as number);
      case 'specific_days':
        return HabitFrequency.specificDays(target as number[]);
      default: {
        const _exhaustive: never = type;
        throw new DomainError(`Unknown frequency type: "${String(_exhaustive)}".`);
      }
    }
  }

  // ─── Getters ──────────────────────────────────────────────────────────────

  get type(): FrequencyType {
    return this._type;
  }

  /** Returns the raw target: a number for weekly_count, a number[] for specific_days, 0 for daily. */
  get target(): number | ReadonlyArray<number> {
    return this._target;
  }

  // ─── Derived helpers ──────────────────────────────────────────────────────

  /** Whether the habit is due on a given calendar date. */
  isDueOn(date: Date): boolean {
    switch (this._type) {
      case 'daily':
        return true;
      case 'weekly_count':
        // Due any day; presence of N completions in the week fulfils the goal.
        // For "is it due today?" we return true every day so the UI can show it.
        return true;
      case 'specific_days':
        return (this._target as ReadonlyArray<number>).includes(date.getDay());
    }
  }

  /**
   * Returns the expected period length in days used for streak calculation.
   * - daily / specific_days: 1 day
   * - weekly_count: 7 days
   */
  periodDays(): number {
    switch (this._type) {
      case 'daily':
        return 1;
      case 'weekly_count':
        return 7;
      case 'specific_days':
        return 1;
    }
  }

  equals(other: HabitFrequency): boolean {
    if (this._type !== other._type) return false;
    if (Array.isArray(this._target) && Array.isArray(other._target)) {
      const a = this._target as ReadonlyArray<number>;
      const b = other._target as ReadonlyArray<number>;
      return a.length === b.length && a.every((v, i) => v === b[i]);
    }
    return this._target === other._target;
  }
}
