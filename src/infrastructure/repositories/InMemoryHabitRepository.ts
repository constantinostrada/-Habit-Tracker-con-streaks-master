import { Habit } from '../../domain/entities/Habit';
import { HabitId } from '../../domain/value-objects/HabitId';
import { HabitName } from '../../domain/value-objects/HabitName';
import { HabitFrequency, type FrequencyType } from '../../domain/value-objects/HabitFrequency';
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
  frequencyType: FrequencyType;
  frequencyTarget: number | number[];
  color: string;
  icon: string;
  reminderTime: string | null;
  streakCurrent: number;
  streakLongest: number;
  streakLastCompletedAt: string | null;
  completedDates: string[];
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}

export class InMemoryHabitRepository implements IHabitRepository {
  private readonly store = new Map<string, SerializedHabit>();

  // ─── IHabitRepository implementation ─────────────────────────────────────

  async findById(id: HabitId, userId: string): Promise<Habit | null> {
    const raw = this.store.get(id.value);
    if (!raw) return null;
    if (raw.userId !== userId) return null;
    return this.toDomain(raw);
  }

  async findAllByUser(userId: string, includeArchived = false): Promise<Habit[]> {
    const results: Habit[] = [];
    for (const raw of this.store.values()) {
      if (raw.userId !== userId) continue;
      if (!includeArchived && raw.archivedAt !== null) continue;
      results.push(this.toDomain(raw));
    }
    return results;
  }

  async create(habit: Habit): Promise<void> {
    this.store.set(habit.id.value, this.toSerialized(habit));
  }

  async update(habit: Habit): Promise<void> {
    this.store.set(habit.id.value, this.toSerialized(habit));
  }

  async archive(habit: Habit): Promise<void> {
    this.store.set(habit.id.value, this.toSerialized(habit));
  }

  async delete(id: HabitId): Promise<void> {
    this.store.delete(id.value);
  }

  // ─── Test/dev utilities ───────────────────────────────────────────────────

  /** Expose store size for testing convenience. */
  get size(): number {
    return this.store.size;
  }

  /** Wipe the store (useful between tests). */
  clear(): void {
    this.store.clear();
  }

  // ─── Serialization helpers ────────────────────────────────────────────────

  private toSerialized(habit: Habit): SerializedHabit {
    const target = habit.frequency.target;
    return {
      id: habit.id.value,
      userId: habit.userId,
      name: habit.name.value,
      description: habit.description,
      frequencyType: habit.frequency.type,
      frequencyTarget: Array.isArray(target) ? [...target] : (target as number),
      color: habit.color,
      icon: habit.icon,
      reminderTime: habit.reminderTime ?? null,
      streakCurrent: habit.streak.current,
      streakLongest: habit.streak.longest,
      streakLastCompletedAt: habit.streak.lastCompletedAt?.toISOString() ?? null,
      completedDates: habit.completedDates.map((d) => d.toISOString()),
      createdAt: habit.createdAt.toISOString(),
      updatedAt: habit.updatedAt.toISOString(),
      archivedAt: habit.archivedAt?.toISOString() ?? null,
    };
  }

  private toDomain(raw: SerializedHabit): Habit {
    const props: import('../../domain/entities/Habit').HabitProps = {
      id: HabitId.create(raw.id),
      userId: raw.userId,
      name: HabitName.create(raw.name),
      description: raw.description,
      frequency: HabitFrequency.reconstitute(raw.frequencyType, raw.frequencyTarget),
      color: raw.color,
      icon: raw.icon,
      streak: Streak.reconstitute(
        raw.streakCurrent,
        raw.streakLongest,
        raw.streakLastCompletedAt ? new Date(raw.streakLastCompletedAt) : null,
      ),
      completedDates: raw.completedDates.map((d) => new Date(d)),
      createdAt: new Date(raw.createdAt),
      updatedAt: new Date(raw.updatedAt),
    };
    if (raw.reminderTime !== null) {
      props.reminderTime = raw.reminderTime;
    }
    if (raw.archivedAt !== null) {
      props.archivedAt = new Date(raw.archivedAt);
    }
    return Habit.reconstitute(props);
  }
}
