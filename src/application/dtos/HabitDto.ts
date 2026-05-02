import type { FrequencyType } from '../../domain/value-objects/HabitFrequency';

/**
 * HabitDto — output contract for habit data crossing the application boundary.
 * Never exposes domain entities directly.
 */
export interface HabitDto {
  id: string;
  userId: string;
  name: string;
  description: string;
  frequencyType: FrequencyType;
  /**
   * The frequency target:
   * - daily:          0 (unused, always 0)
   * - weekly_count:   number (1–7)
   * - specific_days:  number[] (0–6, where 0 = Sunday)
   */
  frequencyTarget: number | number[];
  color: string;
  icon: string;
  reminderTime: string | null; // HH:MM, or null if not set
  streak: {
    current: number;
    longest: number;
    lastCompletedAt: string | null; // ISO-8601
    isActive: boolean;
  };
  completedDates: string[]; // ISO-8601 date strings
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
  archivedAt: string | null; // ISO-8601, or null when active
  isDueToday: boolean;
}

// ─── Input DTOs ───────────────────────────────────────────────────────────────

export interface CreateHabitDto {
  userId: string;
  name: string;
  description: string;
  frequencyType: FrequencyType;
  /**
   * - daily:          omit or pass 0
   * - weekly_count:   number 1–7
   * - specific_days:  number[] with values 0–6
   */
  frequencyTarget?: number | number[];
  color: string;
  icon: string;
  reminderTime?: string; // HH:MM
}

export interface UpdateHabitDto {
  habitId: string;
  userId: string;
  name?: string;
  description?: string;
  color?: string;
  icon?: string;
  /** Pass null to remove the reminder. */
  reminderTime?: string | null;
}

// ─── Other Input DTOs (preserved for existing use-cases) ─────────────────────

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
  includeArchived?: boolean;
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

// ─── Legacy aliases (kept for backward compatibility within this codebase) ────

/** @deprecated Use CreateHabitDto */
export type CreateHabitInputDto = CreateHabitDto;

/** @deprecated Use UpdateHabitDto */
export type UpdateHabitInputDto = UpdateHabitDto;
