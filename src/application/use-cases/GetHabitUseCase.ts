import { HabitId } from '../../domain/value-objects/HabitId';
import { HabitNotFoundException, UnauthorizedError } from '../../domain/errors/DomainError';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { GetHabitInputDto, HabitDto } from '../dtos/HabitDto';
import { HabitMapper } from '../mappers/HabitMapper';

/**
 * GetHabitUseCase — retrieve a single habit by id, scoped to the requesting user.
 */
export class GetHabitUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: GetHabitInputDto): Promise<HabitDto> {
    const habitId = HabitId.create(dto.habitId);
    const habit = await this.habitRepository.findById(habitId, dto.userId);

    if (!habit) {
      throw new HabitNotFoundException(dto.habitId);
    }

    if (habit.userId !== dto.userId) {
      throw new UnauthorizedError();
    }

    return HabitMapper.toDto(habit);
  }
}
