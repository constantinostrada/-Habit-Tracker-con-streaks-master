import { CheckIn } from '../../domain/entities/CheckIn';
import { HabitId } from '../../domain/value-objects/HabitId';
import { DomainError, NotFoundError, UnauthorizedError } from '../../domain/errors/DomainError';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { ICheckInRepository } from '../../domain/repositories/ICheckInRepository';
import type { IIdGenerator } from '../ports/IIdGenerator';
import type { CreateCheckInInputDto, CheckInDto } from '../dtos/CheckInDto';
import { CheckInMapper } from '../mappers/CheckInMapper';

/**
 * CreateCheckInUseCase — records a check-in for a habit on the given calendar date.
 *
 * Idempotent: if a check-in already exists for the same habit + date combination,
 * the existing record is returned without creating a duplicate. This lets clients
 * safely retry or call the endpoint multiple times.
 *
 * Rules:
 *  - Only the habit owner may create check-ins.
 *  - Archived habits are rejected with a ConflictError (409).
 *  - Date defaults to today in UTC when not provided.
 *  - Date is normalised to midnight UTC before any lookup or persistence.
 */
export class CreateCheckInUseCase {
  constructor(
    private readonly habitRepository: IHabitRepository,
    private readonly checkInRepository: ICheckInRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(dto: CreateCheckInInputDto): Promise<CheckInDto> {
    // ── 1. Load & authorise ───────────────────────────────────────────────
    const habitId = HabitId.create(dto.habitId);
    const habit = await this.habitRepository.findById(habitId);

    if (!habit) {
      throw new NotFoundError('Habit', dto.habitId);
    }

    if (habit.userId !== dto.userId) {
      throw new UnauthorizedError();
    }

    if (habit.isArchived) {
      throw new ConflictError('Cannot check-in an archived habit.');
    }

    // ── 2. Normalise date to midnight UTC ─────────────────────────────────
    const rawDate = dto.date ? CheckIn.parseDateString(dto.date) : utcToday();
    const normalisedDate = CheckIn.normaliseToMidnightUtc(rawDate);

    // ── 3. Idempotency check ──────────────────────────────────────────────
    const existing = await this.checkInRepository.findByHabitAndDate(
      dto.habitId,
      normalisedDate,
    );
    if (existing) {
      return CheckInMapper.toDto(existing);
    }

    // ── 4. Create & persist ───────────────────────────────────────────────
    const checkIn = CheckIn.create({
      id: this.idGenerator.generate(),
      habitId: dto.habitId,
      date: normalisedDate,
      ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
    });

    await this.checkInRepository.create(checkIn);

    return CheckInMapper.toDto(checkIn);
  }
}

// ─── Domain-level conflict error ─────────────────────────────────────────────

/**
 * ConflictError — signals a business rule violation where the requested
 * operation cannot proceed due to the current state (e.g. archived habit).
 *
 * Kept here (application layer) because no domain invariant owns it — it is
 * a cross-cutting policy enforced at use-case level.
 */
export class ConflictError extends DomainError {
  readonly isConflict = true as const;

  constructor(message: string) {
    super(message);
    // Ensure instanceof checks work after transpilation
    Object.setPrototypeOf(this, ConflictError.prototype);
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Returns today's date at midnight UTC. */
function utcToday(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}
