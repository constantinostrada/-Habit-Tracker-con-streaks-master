import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { ListHabitsInputDto, HabitDto } from '../dtos/HabitDto';
import { HabitMapper } from '../mappers/HabitMapper';

/**
 * ListHabitsUseCase — return all habits for a user, with optional "due today" filter.
 */
export class ListHabitsUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: ListHabitsInputDto): Promise<HabitDto[]> {
    const habits = dto.onlyDueToday
      ? await this.habitRepository.findDueTodayByUserId(dto.userId)
      : await this.habitRepository.findAllByUserId(dto.userId);

    return HabitMapper.toDtoList(habits);
  }
}
