import type { Habit } from '../../domain/entities/Habit';
import type { HabitDto } from '../dtos/HabitDto';

/**
 * HabitMapper — translates between domain entities and application DTOs.
 * Lives in application because it knows about both domain shapes and DTO contracts.
 */
export class HabitMapper {
  static toDto(habit: Habit): HabitDto {
    return {
      id: habit.id.value,
      userId: habit.userId,
      name: habit.name.value,
      description: habit.description,
      frequency: {
        type: habit.frequency.type,
        daysOfWeek: [...habit.frequency.daysOfWeek],
      },
      streak: {
        current: habit.streak.current,
        longest: habit.streak.longest,
        lastCompletedAt: habit.streak.lastCompletedAt?.toISOString() ?? null,
        isActive: habit.streak.isActive,
      },
      completedDates: habit.completedDates.map((d) => d.toISOString()),
      createdAt: habit.createdAt.toISOString(),
      updatedAt: habit.updatedAt.toISOString(),
      isArchived: habit.isArchived,
      isDueToday: habit.isDueToday(),
    };
  }

  static toDtoList(habits: Habit[]): HabitDto[] {
    return habits.map((h) => HabitMapper.toDto(h));
  }
}
