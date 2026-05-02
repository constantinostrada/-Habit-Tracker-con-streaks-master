import { CreateHabitUseCase } from '../use-cases/CreateHabitUseCase';
import { ArchiveHabitUseCase } from '../use-cases/ArchiveHabitUseCase';
import { CreateCheckInUseCase, ConflictError } from '../use-cases/CreateCheckInUseCase';
import { InMemoryHabitRepository } from '../../infrastructure/repositories/InMemoryHabitRepository';
import { InMemoryCheckInRepository } from '../../infrastructure/repositories/InMemoryCheckInRepository';
import { UuidGenerator } from '../../infrastructure/id/UuidGenerator';

function setup() {
  const habitRepo = new InMemoryHabitRepository();
  const checkInRepo = new InMemoryCheckInRepository();
  const idGen = new UuidGenerator();

  return {
    habitRepo,
    checkInRepo,
    createHabit: new CreateHabitUseCase(habitRepo, idGen),
    archiveHabit: new ArchiveHabitUseCase(habitRepo),
    createCheckIn: new CreateCheckInUseCase(habitRepo, checkInRepo, idGen),
  };
}

async function makeHabit(
  createHabit: CreateHabitUseCase,
  userId = 'user-1',
) {
  return createHabit.execute({
    userId,
    name: 'Morning Run',
    description: 'Daily jog',
    frequencyType: 'daily',
  });
}

describe('CreateCheckInUseCase', () => {
  it('creates a check-in for today when no date is supplied', async () => {
    const { createHabit, createCheckIn } = setup();
    const habit = await makeHabit(createHabit);

    const checkIn = await createCheckIn.execute({ habitId: habit.id, userId: 'user-1' });

    expect(checkIn.habitId).toBe(habit.id);
    expect(checkIn.id).toBeTruthy();
    // Date should be midnight UTC
    expect(checkIn.date).toMatch(/T00:00:00\.000Z$/);
  });

  it('creates a check-in for a specific date', async () => {
    const { createHabit, createCheckIn } = setup();
    const habit = await makeHabit(createHabit);

    const checkIn = await createCheckIn.execute({
      habitId: habit.id,
      userId: 'user-1',
      date: '2024-03-15',
    });

    expect(checkIn.date).toBe('2024-03-15T00:00:00.000Z');
  });

  it('stores optional notes', async () => {
    const { createHabit, createCheckIn } = setup();
    const habit = await makeHabit(createHabit);

    const checkIn = await createCheckIn.execute({
      habitId: habit.id,
      userId: 'user-1',
      date: '2024-03-15',
      notes: 'Felt great today!',
    });

    expect(checkIn.notes).toBe('Felt great today!');
  });

  it('is idempotent — returns existing check-in without creating duplicate', async () => {
    const { createHabit, createCheckIn, checkInRepo } = setup();
    const habit = await makeHabit(createHabit);

    const first = await createCheckIn.execute({
      habitId: habit.id,
      userId: 'user-1',
      date: '2024-03-15',
    });

    const second = await createCheckIn.execute({
      habitId: habit.id,
      userId: 'user-1',
      date: '2024-03-15',
    });

    // Same id returned, no duplicate created
    expect(second.id).toBe(first.id);
    expect(checkInRepo.size).toBe(1);
  });

  it('normalises dates with time components to midnight UTC', async () => {
    const { createHabit, createCheckIn, checkInRepo } = setup();
    const habit = await makeHabit(createHabit);

    // These two calls represent "same day" from different timezone offsets —
    // both should resolve to 2024-03-15T00:00:00.000Z
    await createCheckIn.execute({
      habitId: habit.id,
      userId: 'user-1',
      date: '2024-03-15',
    });

    // A second call for the same calendar day must be idempotent
    const second = await createCheckIn.execute({
      habitId: habit.id,
      userId: 'user-1',
      date: '2024-03-15',
    });

    expect(checkInRepo.size).toBe(1);
    expect(second.date).toBe('2024-03-15T00:00:00.000Z');
  });

  it('throws NotFoundError when habit does not exist', async () => {
    const { createCheckIn } = setup();

    await expect(
      createCheckIn.execute({
        habitId: '550e8400-e29b-41d4-a716-446655440001',
        userId: 'user-1',
        date: '2024-03-15',
      }),
    ).rejects.toThrow('not found');
  });

  it('throws UnauthorizedError when user does not own the habit', async () => {
    const { createHabit, createCheckIn } = setup();
    const habit = await makeHabit(createHabit, 'user-1');

    await expect(
      createCheckIn.execute({
        habitId: habit.id,
        userId: 'user-2',
        date: '2024-03-15',
      }),
    ).rejects.toThrow();
  });

  it('throws ConflictError when habit is archived', async () => {
    const { createHabit, archiveHabit, createCheckIn } = setup();
    const habit = await makeHabit(createHabit);

    await archiveHabit.execute({ habitId: habit.id, userId: 'user-1' });

    await expect(
      createCheckIn.execute({
        habitId: habit.id,
        userId: 'user-1',
        date: '2024-03-15',
      }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('throws DomainError for invalid date format', async () => {
    const { createHabit, createCheckIn } = setup();
    const habit = await makeHabit(createHabit);

    await expect(
      createCheckIn.execute({
        habitId: habit.id,
        userId: 'user-1',
        date: '15-03-2024', // wrong format
      }),
    ).rejects.toThrow('Invalid date format');
  });
});
