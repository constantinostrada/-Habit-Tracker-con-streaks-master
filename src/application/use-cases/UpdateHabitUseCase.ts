import { HabitId } from '../../domain/value-objects/HabitId';
import { HabitName } from '../../domain/value-objects/HabitName';
import { NotFoundError, UnauthorizedError } from '../../domain/errors/DomainError';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { UpdateHabitInputDto, HabitDto } from '../dtos/HabitDto';
import { HabitMapper } from '../mappers/HabitMapper';

/**
 * UpdateHabitUseCase — update mutable fields of an existing habit.
 */
export class UpdateHabitUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: UpdateHabitInputDto): Promise<HabitDto> {
    const habitId = HabitId.create(dto.habitId);
    const habit = await this.habitRepository.findById(habitId);

    if (!habit) {
      throw new NotFoundError('Habit', dto.habitId);
    }

    if (habit.userId !== dto.userId) {
      throw new UnauthorizedError();
    }

    if (dto.name !== undefined) {
      habit.rename(HabitName.create(dto.name));
    }

    if (dto.description !== undefined) {
      habit.updateDescription(dto.description);
    }

    await this.habitRepository.save(habit);

    return HabitMapper.toDto(habit);
  }
}
