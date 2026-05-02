import { HabitId } from '../../domain/value-objects/HabitId';
import { HabitName } from '../../domain/value-objects/HabitName';
import { HabitNotFoundException } from '../../domain/errors/DomainError';
import { UnauthorizedError } from '../../domain/errors/DomainError';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { UpdateHabitDto, HabitDto } from '../dtos/HabitDto';
import { HabitMapper } from '../mappers/HabitMapper';

/**
 * UpdateHabitUseCase — update mutable fields of an existing habit.
 */
export class UpdateHabitUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: UpdateHabitDto): Promise<HabitDto> {
    const habitId = HabitId.create(dto.habitId);
    const habit = await this.habitRepository.findById(habitId, dto.userId);

    if (!habit) {
      throw new HabitNotFoundException(dto.habitId);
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

    if (dto.color !== undefined) {
      habit.updateColor(dto.color);
    }

    if (dto.icon !== undefined) {
      habit.updateIcon(dto.icon);
    }

    if (dto.reminderTime !== undefined) {
      // null means "remove reminder"
      habit.updateReminderTime(dto.reminderTime ?? undefined);
    }

    await this.habitRepository.update(habit);

    return HabitMapper.toDto(habit);
  }
}
