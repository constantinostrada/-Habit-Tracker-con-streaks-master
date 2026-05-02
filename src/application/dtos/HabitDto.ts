import type { FrequencyType } from '../../domain/value-objects/Frequency';

/**
 * HabitDto — output contract for habit data crossing the application boundary.
 * Never exposes domain entities directly.
 */
export interface HabitDto {
  id: string;
  userId: string;
  name: string;
  description: string;
  frequency: {
    type: FrequencyType;
    daysOfWeek: number[];
  };
  streak: {
    current: number;
    longest: number;
    lastCompletedAt: string | null; // ISO-8601
    isActive: boolean;
  };
  completedDates: string[]; // ISO-8601 date strings
  createdAt: string;
  updatedAt: string;
  isArchived: boolean;
  isDueToday: boolean;
}

// ─── Input DTOs ───────────────────────────────────────────────────────────────

export interface CreateHabitInputDto {
  userId: string;
  name: string;
  description: string;
  frequencyType: FrequencyType;
  /** Required when frequencyType === 'custom'. */
  daysOfWeek?: number[];
}

export interface UpdateHabitInputDto {
  habitId: string;
  userId: string;
  name?: string;
  description?: string;
}

export interface MarkHabitCompletedInputDto {
  habitId: string;
  userId: string;
  /** ISO date string; defaults to today if omitted. */
  date?: string;
}

export interface UnmarkHabitCompletedInputDto {
  habitId: string;
  userId: string;
  date: string;
}

export interface GetHabitInputDto {
  habitId: string;
  userId: string;
}

export interface ListHabitsInputDto {
  userId: string;
  onlyDueToday?: boolean;
}

export interface ArchiveHabitInputDto {
  habitId: string;
  userId: string;
}

export interface DeleteHabitInputDto {
  habitId: string;
  userId: string;
}
