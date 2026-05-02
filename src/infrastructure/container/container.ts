/**
 * container.ts — manual Dependency Injection composition root.
 *
 * Wires infrastructure implementations to application use cases.
 * This is the ONLY place where infrastructure and application are coupled.
 *
 * For a production app, swap InMemory* repositories for real DB adapters here.
 */

import { InMemoryHabitRepository } from '../repositories/InMemoryHabitRepository';
import { InMemoryUserRepository } from '../repositories/InMemoryUserRepository';
import { InMemoryCheckInRepository } from '../repositories/InMemoryCheckInRepository';
import { UuidGenerator } from '../id/UuidGenerator';

import { CreateHabitUseCase } from '../../application/use-cases/CreateHabitUseCase';
import { GetHabitUseCase } from '../../application/use-cases/GetHabitUseCase';
import { ListHabitsUseCase } from '../../application/use-cases/ListHabitsUseCase';
import { UpdateHabitUseCase } from '../../application/use-cases/UpdateHabitUseCase';
import { MarkHabitCompletedUseCase } from '../../application/use-cases/MarkHabitCompletedUseCase';
import { UnmarkHabitCompletedUseCase } from '../../application/use-cases/UnmarkHabitCompletedUseCase';
import { ArchiveHabitUseCase } from '../../application/use-cases/ArchiveHabitUseCase';
import { DeleteHabitUseCase } from '../../application/use-cases/DeleteHabitUseCase';
import { GetStreakSummaryUseCase } from '../../application/use-cases/GetStreakSummaryUseCase';
import { CreateCheckInUseCase } from '../../application/use-cases/CreateCheckInUseCase';
import { DeleteCheckInUseCase } from '../../application/use-cases/DeleteCheckInUseCase';
import { ListCheckInsByHabitUseCase } from '../../application/use-cases/ListCheckInsByHabitUseCase';

// ─── Singletons (module-level, shared across requests in the same process) ────
const habitRepository = new InMemoryHabitRepository();
const userRepository = new InMemoryUserRepository();
const checkInRepository = new InMemoryCheckInRepository();
const idGenerator = new UuidGenerator();

// ─── Use case factories (new instance per call keeps them stateless) ──────────

export function makeCreateHabitUseCase(): CreateHabitUseCase {
  return new CreateHabitUseCase(habitRepository, idGenerator);
}

export function makeGetHabitUseCase(): GetHabitUseCase {
  return new GetHabitUseCase(habitRepository);
}

export function makeListHabitsUseCase(): ListHabitsUseCase {
  return new ListHabitsUseCase(habitRepository);
}

export function makeUpdateHabitUseCase(): UpdateHabitUseCase {
  return new UpdateHabitUseCase(habitRepository);
}

export function makeMarkHabitCompletedUseCase(): MarkHabitCompletedUseCase {
  return new MarkHabitCompletedUseCase(habitRepository);
}

export function makeUnmarkHabitCompletedUseCase(): UnmarkHabitCompletedUseCase {
  return new UnmarkHabitCompletedUseCase(habitRepository);
}

export function makeArchiveHabitUseCase(): ArchiveHabitUseCase {
  return new ArchiveHabitUseCase(habitRepository);
}

export function makeDeleteHabitUseCase(): DeleteHabitUseCase {
  return new DeleteHabitUseCase(habitRepository);
}

export function makeGetStreakSummaryUseCase(): GetStreakSummaryUseCase {
  return new GetStreakSummaryUseCase(habitRepository);
}

export function makeCreateCheckInUseCase(): CreateCheckInUseCase {
  return new CreateCheckInUseCase(habitRepository, checkInRepository, idGenerator);
}

export function makeDeleteCheckInUseCase(): DeleteCheckInUseCase {
  return new DeleteCheckInUseCase(habitRepository, checkInRepository);
}

export function makeListCheckInsByHabitUseCase(): ListCheckInsByHabitUseCase {
  return new ListCheckInsByHabitUseCase(habitRepository, checkInRepository);
}

// Exported for testing (allows seeding / clearing between tests)
export { habitRepository, userRepository, checkInRepository };
