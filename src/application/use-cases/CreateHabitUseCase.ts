import { Habit } from '../../domain/entities/Habit';
import { HabitId } from '../../domain/value-objects/HabitId';
import { HabitName } from '../../domain/value-objects/HabitName';
import { HabitFrequency } from '../../domain/value-objects/HabitFrequency';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { IIdGenerator } from '../ports/IIdGenerator';
import type { CreateHabitDto, HabitDto } from '../dtos/HabitDto';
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

  async execute(dto: CreateHabitDto): Promise<HabitDto> {
    const id = HabitId.create(this.idGenerator.generate());
    const name = HabitName.create(dto.name);

    const frequency = this.buildFrequency(dto);

    const createProps = {
      id,
      userId: dto.userId,
      name,
      description: dto.description,
      frequency,
      color: dto.color,
      icon: dto.icon,
    };
    const habit = Habit.create(
      dto.reminderTime !== undefined
        ? { ...createProps, reminderTime: dto.reminderTime }
        : createProps,
    );

    await this.habitRepository.create(habit);

    return HabitMapper.toDto(habit);
  }

  private buildFrequency(dto: CreateHabitDto): HabitFrequency {
    switch (dto.frequencyType) {
      case 'daily':
        return HabitFrequency.daily();

      case 'weekly_count': {
        const count = dto.frequencyTarget as number;
        return HabitFrequency.weeklyCount(count);
      }

      case 'specific_days': {
        const days = dto.frequencyTarget as number[];
        return HabitFrequency.specificDays(days);
      }

      default: {
        const _exhaustive: never = dto.frequencyType;
        throw new Error(`Unsupported frequencyType: "${String(_exhaustive)}".`);
      }
    }
  }
}
