import { HabitId } from '../../domain/value-objects/HabitId';
import { NotFoundError, UnauthorizedError } from '../../domain/errors/DomainError';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { ArchiveHabitInputDto, HabitDto } from '../dtos/HabitDto';
import { HabitMapper } from '../mappers/HabitMapper';

/**
 * ArchiveHabitUseCase — soft-delete a habit so it no longer appears in active lists.
 */
export class ArchiveHabitUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: ArchiveHabitInputDto): Promise<HabitDto> {
    const habitId = HabitId.create(dto.habitId);
    const habit = await this.habitRepository.findById(habitId);

    if (!habit) {
      throw new NotFoundError('Habit', dto.habitId);
    }

    if (habit.userId !== dto.userId) {
      throw new UnauthorizedError();
    }

    habit.archive();

    await this.habitRepository.save(habit);

    return HabitMapper.toDto(habit);
  }
}
