import type { Habit } from '../entities/Habit';
import type { HabitId } from '../value-objects/HabitId';

/**
 * IHabitRepository — repository interface for the Habit aggregate.
 *
 * Defines WHAT persistence operations exist; the HOW lives in infrastructure.
 * All methods are async because most real implementations involve I/O.
 */
export interface IHabitRepository {
  /**
   * Find a single Habit by its identity, scoped to the owning user.
   * Returns null if the habit does not exist or belongs to a different user.
   */
  findById(id: HabitId, userId: string): Promise<Habit | null>;

  /**
   * Return all habits belonging to a given user.
   * When includeArchived is false (default) only active habits are returned.
   */
  findAllByUser(userId: string, includeArchived?: boolean): Promise<Habit[]>;

  /** Persist a brand-new Habit for the first time. */
  create(habit: Habit): Promise<void>;

  /** Persist changes to an existing Habit. */
  update(habit: Habit): Promise<void>;

  /**
   * Soft-delete: mark the habit as archived without removing it from storage.
   * Delegates the actual state change to the domain entity before calling this.
   */
  archive(habit: Habit): Promise<void>;

  /** Permanently remove a habit record. */
  delete(id: HabitId): Promise<void>;
}
