import type { CheckIn } from '../entities/CheckIn';

/**
 * ICheckInRepository — persistence contract for CheckIn records.
 *
 * All methods are async to accommodate any I/O-bound implementation
 * (in-memory, Prisma, raw SQL, etc.).
 */
export interface ICheckInRepository {
  /**
   * Find a CheckIn by habit + calendar date.
   * Returns null if no check-in exists for that combination.
   */
  findByHabitAndDate(habitId: string, date: Date): Promise<CheckIn | null>;

  /**
   * Return all CheckIns for a habit within an inclusive date range.
   * Both `fromDate` and `toDate` should be midnight-UTC dates.
   */
  findByHabitInRange(habitId: string, fromDate: Date, toDate: Date): Promise<CheckIn[]>;

  /** Persist a new CheckIn. */
  create(checkIn: CheckIn): Promise<void>;

  /** Permanently remove a CheckIn by its id. */
  delete(id: string): Promise<void>;
}
