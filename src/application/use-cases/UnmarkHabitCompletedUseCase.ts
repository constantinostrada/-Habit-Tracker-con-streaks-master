import { HabitId } from '../../domain/value-objects/HabitId';
import { HabitNotFoundException, UnauthorizedError } from '../../domain/errors/DomainError';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { UnmarkHabitCompletedInputDto, HabitDto } from '../dtos/HabitDto';
import { HabitMapper } from '../mappers/HabitMapper';

/**
 * UnmarkHabitCompletedUseCase — removes a previously recorded completion.
 */
export class UnmarkHabitCompletedUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: UnmarkHabitCompletedInputDto): Promise<HabitDto> {
    const habitId = HabitId.create(dto.habitId);
    const habit = await this.habitRepository.findById(habitId, dto.userId);

    if (!habit) {
      throw new HabitNotFoundException(dto.habitId);
    }

    if (habit.userId !== dto.userId) {
      throw new UnauthorizedError();
    }

    habit.unmarkCompleted(new Date(dto.date));

    await this.habitRepository.update(habit);

    return HabitMapper.toDto(habit);
  }
}
