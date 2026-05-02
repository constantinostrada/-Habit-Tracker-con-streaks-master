import { DomainError } from '../errors/DomainError';

export interface CheckInProps {
  id: string;
  habitId: string;
  /** Normalised to midnight UTC — no time component. */
  date: Date;
  notes?: string | undefined;
  createdAt: Date;
}

export interface CreateCheckInProps {
  id: string;
  habitId: string;
  date: Date;
  notes?: string | undefined;
  createdAt?: Date | undefined;
}

/**
 * CheckIn — records that a habit was fulfilled on a specific calendar day.
 *
 * Invariants:
 *  - `date` is always midnight UTC (time component stripped).
 *  - A CheckIn is immutable after creation; it can only be deleted.
 */
export class CheckIn {
  private readonly _id: string;
  private readonly _habitId: string;
  private readonly _date: Date;
  private readonly _notes: string | undefined;
  private readonly _createdAt: Date;

  private constructor(props: CheckInProps) {
    this._id = props.id;
    this._habitId = props.habitId;
    this._date = props.date;
    this._notes = props.notes;
    this._createdAt = props.createdAt;
  }

  /**
   * Factory: create a new CheckIn.
   * The `date` is normalised to midnight UTC so that two calls on the same
   * calendar day — regardless of the caller's timezone offset — produce the
   * same canonical date value.
   */
  static create(props: CreateCheckInProps): CheckIn {
    if (!props.id || props.id.trim().length === 0) {
      throw new DomainError('CheckIn id cannot be empty.');
    }
    if (!props.habitId || props.habitId.trim().length === 0) {
      throw new DomainError('CheckIn habitId cannot be empty.');
    }

    const normalisedDate = CheckIn.normaliseToMidnightUtc(props.date);
    const now = props.createdAt ?? new Date();

    return new CheckIn({
      id: props.id,
      habitId: props.habitId,
      date: normalisedDate,
      ...(props.notes !== undefined ? { notes: props.notes } : {}),
      createdAt: now,
    });
  }

  /**
   * Factory: reconstitute a CheckIn from persistence.
   * Assumes `date` is already normalised.
   */
  static reconstitute(props: CheckInProps): CheckIn {
    return new CheckIn(props);
  }

  // ─── Getters ─────────────────────────────────────────────────────────────

  get id(): string {
    return this._id;
  }

  get habitId(): string {
    return this._habitId;
  }

  get date(): Date {
    return this._date;
  }

  get notes(): string | undefined {
    return this._notes;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  // ─── Static helpers ───────────────────────────────────────────────────────

  /**
   * Strips time from a Date and returns a new Date at midnight UTC.
   * Example: 2024-06-15T14:30:00+05:00 → 2024-06-15T00:00:00.000Z
   */
  static normaliseToMidnightUtc(date: Date): Date {
    return new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
    );
  }

  /**
   * Parse a YYYY-MM-DD string into a midnight-UTC Date.
   * Treats the string as a calendar date in UTC.
   */
  static parseDateString(dateStr: string): Date {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
    if (!match) {
      throw new DomainError(`Invalid date format: "${dateStr}". Expected YYYY-MM-DD.`);
    }
    const [, year, month, day] = match.map(Number) as [number, number, number, number];
    const date = new Date(Date.UTC(year, month - 1, day));
    if (isNaN(date.getTime())) {
      throw new DomainError(`Invalid date: "${dateStr}".`);
    }
    return date;
  }
}
