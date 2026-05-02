import { HabitId } from '../value-objects/HabitId';
import { HabitName } from '../value-objects/HabitName';
import { Streak } from '../value-objects/Streak';
import { HabitFrequency } from '../value-objects/HabitFrequency';
import { DomainError } from '../errors/DomainError';

export interface HabitProps {
  id: HabitId;
  userId: string;
  name: HabitName;
  description: string;
  frequency: HabitFrequency;
  color: string;
  icon: string;
  reminderTime?: string; // HH:MM format, e.g. "08:30"
  streak: Streak;
  completedDates: Date[];
  createdAt: Date;
  updatedAt: Date;
  archivedAt?: Date;
}

export interface CreateHabitProps {
  id: HabitId;
  userId: string;
  name: HabitName;
  description: string;
  frequency: HabitFrequency;
  color: string;
  icon: string;
  reminderTime?: string;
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
  private _frequency: HabitFrequency;
  private _color: string;
  private _icon: string;
  private _reminderTime: string | undefined;
  private _streak: Streak;
  private _completedDates: Date[];
  private readonly _createdAt: Date;
  private _updatedAt: Date;
  private _archivedAt: Date | undefined;

  private constructor(props: HabitProps) {
    this._id = props.id;
    this._userId = props.userId;
    this._name = props.name;
    this._description = props.description;
    this._frequency = props.frequency;
    this._color = props.color;
    this._icon = props.icon;
    this._reminderTime = props.reminderTime;
    this._streak = props.streak;
    this._completedDates = props.completedDates;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
    this._archivedAt = props.archivedAt;
  }

  /**
   * Factory method: create a brand-new habit (no history yet).
   */
  static create(props: CreateHabitProps): Habit {
    const now = props.createdAt ?? new Date();
    const habitProps: HabitProps = {
      id: props.id,
      userId: props.userId,
      name: props.name,
      description: props.description,
      frequency: props.frequency,
      color: props.color,
      icon: props.icon,
      streak: Streak.initial(),
      completedDates: [],
      createdAt: now,
      updatedAt: now,
    };
    if (props.reminderTime !== undefined) {
      habitProps.reminderTime = props.reminderTime;
    }
    return new Habit(habitProps);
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

  get frequency(): HabitFrequency {
    return this._frequency;
  }

  get color(): string {
    return this._color;
  }

  get icon(): string {
    return this._icon;
  }

  get reminderTime(): string | undefined {
    return this._reminderTime;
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

  /** Date when the habit was archived, or undefined if it is still active. */
  get archivedAt(): Date | undefined {
    return this._archivedAt;
  }

  /** Convenience: whether this habit has been archived. */
  get isArchived(): boolean {
    return this._archivedAt !== undefined;
  }

  // ─── Business methods ─────────────────────────────────────────────────────

  /**
   * Mark the habit as completed on a given date.
   * Enforces: archived habits cannot be completed; no duplicate dates.
   * Updates the streak accordingly.
   */
  markCompleted(date: Date): void {
    if (this.isArchived) {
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
    if (this.isArchived) {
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
    if (this.isArchived) {
      throw new DomainError('Cannot rename an archived habit.');
    }
    this._name = name;
    this._updatedAt = new Date();
  }

  /** Update description. */
  updateDescription(description: string): void {
    if (this.isArchived) {
      throw new DomainError('Cannot update an archived habit.');
    }
    this._description = description;
    this._updatedAt = new Date();
  }

  /** Update color. */
  updateColor(color: string): void {
    if (this.isArchived) {
      throw new DomainError('Cannot update an archived habit.');
    }
    this._color = color;
    this._updatedAt = new Date();
  }

  /** Update icon. */
  updateIcon(icon: string): void {
    if (this.isArchived) {
      throw new DomainError('Cannot update an archived habit.');
    }
    this._icon = icon;
    this._updatedAt = new Date();
  }

  /** Set or clear the reminder time (HH:MM). */
  updateReminderTime(reminderTime: string | undefined): void {
    if (this.isArchived) {
      throw new DomainError('Cannot update an archived habit.');
    }
    if (reminderTime !== undefined) {
      const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
      if (!timeRegex.test(reminderTime)) {
        throw new DomainError(
          `Invalid reminderTime "${reminderTime}". Expected HH:MM format (e.g. "08:30").`,
        );
      }
    }
    this._reminderTime = reminderTime;
    this._updatedAt = new Date();
  }

  /** Archive the habit — soft delete. Sets archivedAt timestamp. */
  archive(): void {
    if (this.isArchived) {
      throw new DomainError('Habit is already archived.');
    }
    this._archivedAt = new Date();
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
