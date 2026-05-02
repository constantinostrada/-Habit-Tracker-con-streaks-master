import { HabitId } from '../../domain/value-objects/HabitId';
import { HabitNotFoundException, UnauthorizedError } from '../../domain/errors/DomainError';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { MarkHabitCompletedInputDto, HabitDto } from '../dtos/HabitDto';
import { HabitMapper } from '../mappers/HabitMapper';

/**
 * MarkHabitCompletedUseCase — records a completion for a habit on the given date.
 * Streak is automatically recalculated inside the Habit entity.
 */
export class MarkHabitCompletedUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: MarkHabitCompletedInputDto): Promise<HabitDto> {
    const habitId = HabitId.create(dto.habitId);
    const habit = await this.habitRepository.findById(habitId, dto.userId);

    if (!habit) {
      throw new HabitNotFoundException(dto.habitId);
    }

    if (habit.userId !== dto.userId) {
      throw new UnauthorizedError();
    }

    const completionDate = dto.date ? new Date(dto.date) : new Date();
    habit.markCompleted(completionDate);

    await this.habitRepository.update(habit);

    return HabitMapper.toDto(habit);
  }
}
