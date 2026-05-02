import { CheckIn } from '../../domain/entities/CheckIn';
import { HabitId } from '../../domain/value-objects/HabitId';
import { NotFoundError, UnauthorizedError } from '../../domain/errors/DomainError';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { ICheckInRepository } from '../../domain/repositories/ICheckInRepository';
import type { DeleteCheckInInputDto } from '../dtos/CheckInDto';

/**
 * DeleteCheckInUseCase — removes the check-in for a habit on a specific date.
 *
 * Rules:
 *  - Only the habit owner may delete check-ins.
 *  - If no check-in exists for that date, a NotFoundError is thrown.
 */
export class DeleteCheckInUseCase {
  constructor(
    private readonly habitRepository: IHabitRepository,
    private readonly checkInRepository: ICheckInRepository,
  ) {}

  async execute(dto: DeleteCheckInInputDto): Promise<void> {
    // ── 1. Load & authorise ───────────────────────────────────────────────
    const habitId = HabitId.create(dto.habitId);
    const habit = await this.habitRepository.findById(habitId);

    if (!habit) {
      throw new NotFoundError('Habit', dto.habitId);
    }

    if (habit.userId !== dto.userId) {
      throw new UnauthorizedError();
    }

    // ── 2. Resolve the check-in ───────────────────────────────────────────
    const normalisedDate = CheckIn.parseDateString(dto.date);
    const checkIn = await this.checkInRepository.findByHabitAndDate(
      dto.habitId,
      normalisedDate,
    );

    if (!checkIn) {
      throw new NotFoundError('CheckIn', `${dto.habitId}@${dto.date}`);
    }

    // ── 3. Delete ─────────────────────────────────────────────────────────
    await this.checkInRepository.delete(checkIn.id);
  }
}
