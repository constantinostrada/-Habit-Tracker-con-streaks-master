import { Habit } from '../../domain/entities/Habit';
import { HabitId } from '../../domain/value-objects/HabitId';
import { HabitName } from '../../domain/value-objects/HabitName';
import { Frequency } from '../../domain/value-objects/Frequency';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { IIdGenerator } from '../ports/IIdGenerator';
import type { CreateHabitInputDto, HabitDto } from '../dtos/HabitDto';
import { HabitMapper } from '../mappers/HabitMapper';

/**
 * CreateHabitUseCase — registers a new habit for a user.
 *
 * Validates input via domain value objects, delegates persistence to the
 * repository, and returns a DTO (never a domain entity).
 */
export class CreateHabitUseCase {
  constructor(
    private readonly habitRepository: IHabitRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(dto: CreateHabitInputDto): Promise<HabitDto> {
    const id = HabitId.create(this.idGenerator.generate());
    const name = HabitName.create(dto.name);

    const frequency =
      dto.frequencyType === 'custom'
        ? Frequency.custom(dto.daysOfWeek ?? [])
        : dto.frequencyType === 'weekly'
          ? Frequency.weekly()
          : Frequency.daily();

    const habit = Habit.create({
      id,
      userId: dto.userId,
      name,
      description: dto.description,
      frequency,
    });

    await this.habitRepository.save(habit);

    return HabitMapper.toDto(habit);
  }
}
