import { HabitId } from '../value-objects/HabitId';
import { HabitName } from '../value-objects/HabitName';
import { Streak } from '../value-objects/Streak';
import { Frequency } from '../value-objects/Frequency';
import { DomainError } from '../errors/DomainError';

export interface HabitProps {
  id: HabitId;
  userId: string;
  name: HabitName;
  description: string;
  frequency: Frequency;
  streak: Streak;
  completedDates: Date[];
  createdAt: Date;
  updatedAt: Date;
  isArchived: boolean;
}

export interface CreateHabitProps {
  id: HabitId;
  userId: string;
  name: HabitName;
  description: string;
  frequency: Frequency;
  createdAt?: Date;
}

/**
 * Habit — the core aggregate root.
 * Encapsulates all business rules around tracking a habit and its streak.
 */
export class Habit {
  private readonly _id: HabitId;
  private readonly _userId: string;
  private _name: HabitName;
  private _description: string;
  private _frequency: Frequency;
  private _streak: Streak;
  private _completedDates: Date[];
  private readonly _createdAt: Date;
  private _updatedAt: Date;
  private _isArchived: boolean;

  private constructor(props: HabitProps) {
    this._id = props.id;
    this._userId = props.userId;
    this._name = props.name;
    this._description = props.description;
    this._frequency = props.frequency;
    this._streak = props.streak;
    this._completedDates = props.completedDates;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
    this._isArchived = props.isArchived;
  }

  /**
   * Factory method: create a brand-new habit (no history yet).
   */
  static create(props: CreateHabitProps): Habit {
    const now = props.createdAt ?? new Date();
    return new Habit({
      id: props.id,
      userId: props.userId,
      name: props.name,
      description: props.description,
      frequency: props.frequency,
      streak: Streak.initial(),
      completedDates: [],
      createdAt: now,
      updatedAt: now,
      isArchived: false,
    });
  }

  /**
   * Factory method: reconstitute a habit from persistence.
   */
  static reconstitute(props: HabitProps): Habit {
    return new Habit(props);
  }

  // ─── Getters ─────────────────────────────────────────────────────────────

  get id(): HabitId {
    return this._id;
  }

  get userId(): string {
    return this._userId;
  }

  get name(): HabitName {
    return this._name;
  }

  get description(): string {
    return this._description;
  }

  get frequency(): Frequency {
    return this._frequency;
  }

  get streak(): Streak {
    return this._streak;
  }

  get completedDates(): ReadonlyArray<Date> {
    return [...this._completedDates];
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  get isArchived(): boolean {
    return this._isArchived;
  }

  // ─── Business methods ─────────────────────────────────────────────────────

  /**
   * Mark the habit as completed on a given date.
   * Enforces: archived habits cannot be completed; no duplicate dates.
   * Updates the streak accordingly.
   */
  markCompleted(date: Date): void {
    if (this._isArchived) {
      throw new DomainError('Cannot complete an archived habit.');
    }

    const normalised = this.normaliseDate(date);

    if (this.isCompletedOn(normalised)) {
      throw new DomainError(`Habit already marked as completed on ${normalised.toISOString()}.`);
    }

    this._completedDates.push(normalised);
    this._completedDates.sort((a, b) => a.getTime() - b.getTime());

    this._streak = this._streak.recalculate(this._completedDates, this._frequency);
    this._updatedAt = new Date();
  }

  /**
   * Un-mark a previously completed date.
   */
  unmarkCompleted(date: Date): void {
    if (this._isArchived) {
      throw new DomainError('Cannot edit an archived habit.');
    }

    const normalised = this.normaliseDate(date);

    if (!this.isCompletedOn(normalised)) {
      throw new DomainError(`Habit was not completed on ${normalised.toISOString()}.`);
    }

    this._completedDates = this._completedDates.filter(
      (d) => d.toDateString() !== normalised.toDateString(),
    );

    this._streak = this._streak.recalculate(this._completedDates, this._frequency);
    this._updatedAt = new Date();
  }

  /** Rename the habit. */
  rename(name: HabitName): void {
    if (this._isArchived) {
      throw new DomainError('Cannot rename an archived habit.');
    }
    this._name = name;
    this._updatedAt = new Date();
  }

  /** Update description. */
  updateDescription(description: string): void {
    if (this._isArchived) {
      throw new DomainError('Cannot update an archived habit.');
    }
    this._description = description;
    this._updatedAt = new Date();
  }

  /** Archive the habit — soft delete. */
  archive(): void {
    if (this._isArchived) {
      throw new DomainError('Habit is already archived.');
    }
    this._isArchived = true;
    this._updatedAt = new Date();
  }

  /** Check whether the habit was completed on a specific date. */
  isCompletedOn(date: Date): boolean {
    const normalised = this.normaliseDate(date);
    return this._completedDates.some(
      (d) => d.toDateString() === normalised.toDateString(),
    );
  }

  /** Whether the habit is due today according to its frequency. */
  isDueToday(): boolean {
    return this._frequency.isDueOn(new Date());
  }

  // ─── Private helpers ──────────────────────────────────────────────────────

  /** Strip time component — only the calendar day matters. */
  private normaliseDate(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }
}
