import type { Habit } from '../entities/Habit';
import type { HabitId } from '../value-objects/HabitId';

/**
 * IHabitRepository — repository interface for the Habit aggregate.
 *
 * Defines WHAT persistence operations exist; the HOW lives in infrastructure.
 * All methods are async because most real implementations involve I/O.
 */
export interface IHabitRepository {
  /** Persist a new or updated Habit. */
  save(habit: Habit): Promise<void>;

  /** Find a single Habit by its identity. Returns null if not found. */
  findById(id: HabitId): Promise<Habit | null>;

  /** Return all habits belonging to a given user. */
  findAllByUserId(userId: string): Promise<Habit[]>;

  /**
   * Return all active (non-archived) habits belonging to a user
   * that are due on today's date.
   */
  findDueTodayByUserId(userId: string): Promise<Habit[]>;

  /** Permanently remove a habit record. */
  delete(id: HabitId): Promise<void>;
}
