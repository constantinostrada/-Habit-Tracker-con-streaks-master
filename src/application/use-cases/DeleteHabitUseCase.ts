import { HabitId } from '../../domain/value-objects/HabitId';
import { HabitNotFoundException, UnauthorizedError } from '../../domain/errors/DomainError';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { DeleteHabitInputDto } from '../dtos/HabitDto';

/**
 * DeleteHabitUseCase — permanently remove a habit record.
 */
export class DeleteHabitUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: DeleteHabitInputDto): Promise<void> {
    const habitId = HabitId.create(dto.habitId);
    const habit = await this.habitRepository.findById(habitId, dto.userId);

    if (!habit) {
      throw new HabitNotFoundException(dto.habitId);
    }

    if (habit.userId !== dto.userId) {
      throw new UnauthorizedError();
    }

    await this.habitRepository.delete(habitId);
  }
}
