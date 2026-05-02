import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { ListHabitsInputDto, HabitDto } from '../dtos/HabitDto';
import { HabitMapper } from '../mappers/HabitMapper';

/**
 * ListHabitsUseCase — return all habits for a user.
 *
 * Supports optional filters:
 * - includeArchived: when true, archived habits are included (default: false)
 * - onlyDueToday:   when true, only habits due today are returned
 */
export class ListHabitsUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: ListHabitsInputDto): Promise<HabitDto[]> {
    const habits = await this.habitRepository.findAllByUser(
      dto.userId,
      dto.includeArchived ?? false,
    );

    const filtered = dto.onlyDueToday
      ? habits.filter((h) => !h.isArchived && h.isDueToday())
      : habits;

    return HabitMapper.toDtoList(filtered);
  }
}
