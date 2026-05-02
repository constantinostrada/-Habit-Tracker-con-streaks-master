import { CheckIn } from '../../domain/entities/CheckIn';
import { HabitId } from '../../domain/value-objects/HabitId';
import { NotFoundError, UnauthorizedError } from '../../domain/errors/DomainError';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { ICheckInRepository } from '../../domain/repositories/ICheckInRepository';
import type { ListCheckInsInputDto, CheckInDto } from '../dtos/CheckInDto';
import { CheckInMapper } from '../mappers/CheckInMapper';

/**
 * ListCheckInsByHabitUseCase — retrieves all check-ins for a habit within a
 * date range. Designed to hydrate calendar/streak UIs.
 *
 * Rules:
 *  - Only the habit owner may query check-ins.
 *  - Both `fromDate` and `toDate` are YYYY-MM-DD strings; they are inclusive.
 *  - Results are returned in ascending date order.
 */
export class ListCheckInsByHabitUseCase {
  constructor(
    private readonly habitRepository: IHabitRepository,
    private readonly checkInRepository: ICheckInRepository,
  ) {}

  async execute(dto: ListCheckInsInputDto): Promise<CheckInDto[]> {
    // ── 1. Load & authorise ───────────────────────────────────────────────
    const habitId = HabitId.create(dto.habitId);
    const habit = await this.habitRepository.findById(habitId);

    if (!habit) {
      throw new NotFoundError('Habit', dto.habitId);
    }

    if (habit.userId !== dto.userId) {
      throw new UnauthorizedError();
    }

    // ── 2. Parse & normalise dates ────────────────────────────────────────
    const fromDate = CheckIn.parseDateString(dto.fromDate);
    const toDate = CheckIn.parseDateString(dto.toDate);

    // ── 3. Query & return ─────────────────────────────────────────────────
    const checkIns = await this.checkInRepository.findByHabitInRange(
      dto.habitId,
      fromDate,
      toDate,
    );

    // Sort ascending by date (repository implementations may not guarantee order)
    checkIns.sort((a, b) => a.date.getTime() - b.date.getTime());

    return CheckInMapper.toDtoList(checkIns);
  }
}
