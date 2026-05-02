import { Habit } from '../../domain/entities/Habit';
import { HabitId } from '../../domain/value-objects/HabitId';
import { HabitName } from '../../domain/value-objects/HabitName';
import { Frequency } from '../../domain/value-objects/Frequency';
import { Streak } from '../../domain/value-objects/Streak';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';

/**
 * InMemoryHabitRepository — simple in-process store for development / testing.
 *
 * Uses a plain Map<string, SerializedHabit> to simulate a database layer.
 * Maps raw data ↔ domain entities; never leaks internal structures outward.
 */

interface SerializedHabit {
  id: string;
  userId: string;
  name: string;
  description: string;
  frequencyType: string;
  frequencyDaysOfWeek: number[];
  streakCurrent: number;
  streakLongest: number;
  streakLastCompletedAt: string | null;
  completedDates: string[];
  createdAt: string;
  updatedAt: string;
  isArchived: boolean;
}

export class InMemoryHabitRepository implements IHabitRepository {
  private readonly store = new Map<string, SerializedHabit>();

  async save(habit: Habit): Promise<void> {
    const serialized: SerializedHabit = {
      id: habit.id.value,
      userId: habit.userId,
      name: habit.name.value,
      description: habit.description,
      frequencyType: habit.frequency.type,
      frequencyDaysOfWeek: [...habit.frequency.daysOfWeek],
      streakCurrent: habit.streak.current,
      streakLongest: habit.streak.longest,
      streakLastCompletedAt: habit.streak.lastCompletedAt?.toISOString() ?? null,
      completedDates: habit.completedDates.map((d) => d.toISOString()),
      createdAt: habit.createdAt.toISOString(),
      updatedAt: habit.updatedAt.toISOString(),
      isArchived: habit.isArchived,
    };
    this.store.set(serialized.id, serialized);
  }

  async findById(id: HabitId): Promise<Habit | null> {
    const raw = this.store.get(id.value);
    if (!raw) return null;
    return this.toDomain(raw);
  }

  async findAllByUserId(userId: string): Promise<Habit[]> {
    const results: Habit[] = [];
    for (const raw of this.store.values()) {
      if (raw.userId === userId) {
        results.push(this.toDomain(raw));
      }
    }
    return results;
  }

  async findDueTodayByUserId(userId: string): Promise<Habit[]> {
    const all = await this.findAllByUserId(userId);
    return all.filter((h) => !h.isArchived && h.isDueToday());
  }

  async delete(id: HabitId): Promise<void> {
    this.store.delete(id.value);
  }

  /** Expose store size for testing convenience. */
  get size(): number {
    return this.store.size;
  }

  /** Wipe the store (useful between tests). */
  clear(): void {
    this.store.clear();
  }

  // ─── Mapper: raw → domain entity ─────────────────────────────────────────

  private toDomain(raw: SerializedHabit): Habit {
    return Habit.reconstitute({
      id: HabitId.create(raw.id),
      userId: raw.userId,
      name: HabitName.create(raw.name),
      description: raw.description,
      frequency: Frequency.reconstitute({
        type: raw.frequencyType as 'daily' | 'weekly' | 'custom',
        daysOfWeek: raw.frequencyDaysOfWeek,
      }),
      streak: Streak.reconstitute(
        raw.streakCurrent,
        raw.streakLongest,
        raw.streakLastCompletedAt ? new Date(raw.streakLastCompletedAt) : null,
      ),
      completedDates: raw.completedDates.map((d) => new Date(d)),
      createdAt: new Date(raw.createdAt),
      updatedAt: new Date(raw.updatedAt),
      isArchived: raw.isArchived,
    });
  }
}
