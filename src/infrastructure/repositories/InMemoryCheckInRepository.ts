import { CheckIn } from '../../domain/entities/CheckIn';
import type { ICheckInRepository } from '../../domain/repositories/ICheckInRepository';

/**
 * InMemoryCheckInRepository — simple in-process store for development / testing.
 *
 * Enforces the UNIQUE (habitId, date) constraint: `create` throws if a record
 * already exists for the same pair, mirroring what a database UNIQUE index would do.
 * In practice the use case prevents this via the idempotency check, but the
 * repository is the final safety net.
 */

interface SerializedCheckIn {
  id: string;
  habitId: string;
  /** Stored as ISO-8601 midnight-UTC string, e.g. "2024-06-15T00:00:00.000Z" */
  date: string;
  notes?: string | undefined;
  createdAt: string;
}

export class InMemoryCheckInRepository implements ICheckInRepository {
  private readonly store = new Map<string, SerializedCheckIn>();

  // ─── Helpers ──────────────────────────────────────────────────────────────

  /** Stable composite key enforcing the UNIQUE (habitId, date) constraint. */
  private static compositeKey(habitId: string, date: Date): string {
    return `${habitId}::${date.toISOString()}`;
  }

  // ─── ICheckInRepository ───────────────────────────────────────────────────

  async findByHabitAndDate(habitId: string, date: Date): Promise<CheckIn | null> {
    const key = InMemoryCheckInRepository.compositeKey(habitId, date);
    const raw = this.store.get(key);
    return raw ? this.toDomain(raw) : null;
  }

  async findByHabitInRange(habitId: string, fromDate: Date, toDate: Date): Promise<CheckIn[]> {
    const from = fromDate.getTime();
    const to = toDate.getTime();
    const results: CheckIn[] = [];

    for (const raw of this.store.values()) {
      if (raw.habitId !== habitId) continue;
      const ts = new Date(raw.date).getTime();
      if (ts >= from && ts <= to) {
        results.push(this.toDomain(raw));
      }
    }

    return results;
  }

  async create(checkIn: CheckIn): Promise<void> {
    const key = InMemoryCheckInRepository.compositeKey(checkIn.habitId, checkIn.date);

    if (this.store.has(key)) {
      throw new Error(
        `UNIQUE constraint violation: a CheckIn already exists for habit "${checkIn.habitId}" on ${checkIn.date.toISOString()}.`,
      );
    }

    const serialized: SerializedCheckIn = {
      id: checkIn.id,
      habitId: checkIn.habitId,
      date: checkIn.date.toISOString(),
      createdAt: checkIn.createdAt.toISOString(),
    };
    if (checkIn.notes !== undefined) {
      serialized.notes = checkIn.notes;
    }
    this.store.set(key, serialized);
  }

  async delete(id: string): Promise<void> {
    for (const [key, raw] of this.store.entries()) {
      if (raw.id === id) {
        this.store.delete(key);
        return;
      }
    }
    // Deleting a non-existent record is a no-op (idempotent delete)
  }

  // ─── Test helpers ─────────────────────────────────────────────────────────

  get size(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  // ─── Mapper: raw → domain ─────────────────────────────────────────────────

  private toDomain(raw: SerializedCheckIn): CheckIn {
    return CheckIn.reconstitute({
      id: raw.id,
      habitId: raw.habitId,
      date: new Date(raw.date),
      ...(raw.notes !== undefined ? { notes: raw.notes } : {}),
      createdAt: new Date(raw.createdAt),
    });
  }
}
