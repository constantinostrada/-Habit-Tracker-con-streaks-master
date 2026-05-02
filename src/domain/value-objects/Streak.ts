import type { HabitFrequency } from './HabitFrequency';

/**
 * Streak — immutable value object representing the current and longest streak.
 *
 * A "streak" is the number of consecutive periods (days/weeks) a habit has
 * been completed without a gap.
 */
export class Streak {
  private readonly _current: number;
  private readonly _longest: number;
  private readonly _lastCompletedAt: Date | null;

  private constructor(current: number, longest: number, lastCompletedAt: Date | null) {
    this._current = current;
    this._longest = longest;
    this._lastCompletedAt = lastCompletedAt;
  }

  /** A brand-new streak with no history. */
  static initial(): Streak {
    return new Streak(0, 0, null);
  }

  static reconstitute(current: number, longest: number, lastCompletedAt: Date | null): Streak {
    return new Streak(current, longest, lastCompletedAt);
  }

  get current(): number {
    return this._current;
  }

  get longest(): number {
    return this._longest;
  }

  get lastCompletedAt(): Date | null {
    return this._lastCompletedAt;
  }

  get isActive(): boolean {
    return this._current > 0;
  }

  /**
   * Recalculate streak from scratch based on the full sorted list of completed dates.
   * Returns a new immutable Streak value object.
   */
  recalculate(sortedDates: Date[], frequency: HabitFrequency): Streak {
    if (sortedDates.length === 0) {
      return Streak.initial();
    }

    const periodDays = frequency.periodDays();
    const msPerDay = 24 * 60 * 60 * 1000;
    const periodMs = periodDays * msPerDay;

    // Work backwards from the most recent date
    const reversed = [...sortedDates].reverse();
    const today = this.startOfDay(new Date());
    const mostRecent = this.startOfDay(reversed[0]);

    // If the most recent completion is more than one period ago, streak is broken
    const daysSinceLast = Math.round((today.getTime() - mostRecent.getTime()) / msPerDay);
    if (daysSinceLast > periodDays) {
      // Streak is broken — compute longest from history
      const longest = this.computeLongest(sortedDates, periodMs);
      return new Streak(0, longest, mostRecent);
    }

    // Count consecutive period completions going back in time
    let current = 1;
    for (let i = 1; i < reversed.length; i++) {
      const prev = this.startOfDay(reversed[i - 1]);
      const curr = this.startOfDay(reversed[i]);
      const diffMs = prev.getTime() - curr.getTime();

      if (Math.round(diffMs / msPerDay) <= periodDays) {
        current++;
      } else {
        break;
      }
    }

    const longest = Math.max(current, this._longest);
    return new Streak(current, longest, mostRecent);
  }

  // ─── Private helpers ──────────────────────────────────────────────────────

  private startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  private computeLongest(sortedDates: Date[], periodMs: number): number {
    if (sortedDates.length === 0) return 0;

    const msPerDay = 24 * 60 * 60 * 1000;
    let max = 1;
    let run = 1;

    for (let i = 1; i < sortedDates.length; i++) {
      const prev = this.startOfDay(sortedDates[i - 1]);
      const curr = this.startOfDay(sortedDates[i]);
      const diffMs = curr.getTime() - prev.getTime();

      if (Math.round(diffMs / msPerDay) <= Math.round(periodMs / msPerDay)) {
        run++;
        max = Math.max(max, run);
      } else {
        run = 1;
      }
    }

    return Math.max(max, this._longest);
  }
}
