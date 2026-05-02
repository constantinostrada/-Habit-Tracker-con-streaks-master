import { HabitId } from '../../domain/value-objects/HabitId';
import { NotFoundError, UnauthorizedError } from '../../domain/errors/DomainError';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { DeleteHabitInputDto } from '../dtos/HabitDto';

/**
 * DeleteHabitUseCase — permanently remove a habit record.
 */
export class DeleteHabitUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: DeleteHabitInputDto): Promise<void> {
    const habitId = HabitId.create(dto.habitId);
    const habit = await this.habitRepository.findById(habitId);

    if (!habit) {
      throw new NotFoundError('Habit', dto.habitId);
    }

    if (habit.userId !== dto.userId) {
      throw new UnauthorizedError();
    }

    await this.habitRepository.delete(habitId);
  }
}
