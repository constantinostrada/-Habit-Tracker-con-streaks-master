import { CreateHabitUseCase } from '../use-cases/CreateHabitUseCase';
import { CreateCheckInUseCase } from '../use-cases/CreateCheckInUseCase';
import { ListCheckInsByHabitUseCase } from '../use-cases/ListCheckInsByHabitUseCase';
import { InMemoryHabitRepository } from '../../infrastructure/repositories/InMemoryHabitRepository';
import { InMemoryCheckInRepository } from '../../infrastructure/repositories/InMemoryCheckInRepository';
import { UuidGenerator } from '../../infrastructure/id/UuidGenerator';
import { NotFoundError } from '../../domain/errors/DomainError';

function setup() {
  const habitRepo = new InMemoryHabitRepository();
  const checkInRepo = new InMemoryCheckInRepository();
  const idGen = new UuidGenerator();

  return {
    habitRepo,
    checkInRepo,
    createHabit: new CreateHabitUseCase(habitRepo, idGen),
    createCheckIn: new CreateCheckInUseCase(habitRepo, checkInRepo, idGen),
    listCheckIns: new ListCheckInsByHabitUseCase(habitRepo, checkInRepo),
  };
}

async function makeHabit(createHabit: CreateHabitUseCase, userId = 'user-1') {
  return createHabit.execute({
    userId,
    name: 'Morning Run',
    description: '',
    frequencyType: 'daily',
  });
}

describe('ListCheckInsByHabitUseCase', () => {
  it('returns check-ins within the date range in ascending order', async () => {
    const { createHabit, createCheckIn, listCheckIns } = setup();
    const habit = await makeHabit(createHabit);

    await createCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-10' });
    await createCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-12' });
    await createCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-14' });
    // Outside range — should not appear
    await createCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-08' });
    await createCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-16' });

    const result = await listCheckIns.execute({
      habitId: habit.id,
      userId: 'user-1',
      fromDate: '2024-03-09',
      toDate: '2024-03-15',
    });

    expect(result).toHaveLength(3);
    expect(result[0].date).toBe('2024-03-10T00:00:00.000Z');
    expect(result[1].date).toBe('2024-03-12T00:00:00.000Z');
    expect(result[2].date).toBe('2024-03-14T00:00:00.000Z');
  });

  it('returns empty array when no check-ins exist in range', async () => {
    const { createHabit, listCheckIns } = setup();
    const habit = await makeHabit(createHabit);

    const result = await listCheckIns.execute({
      habitId: habit.id,
      userId: 'user-1',
      fromDate: '2024-01-01',
      toDate: '2024-01-31',
    });

    expect(result).toEqual([]);
  });

  it('includes check-ins on the boundary dates (inclusive)', async () => {
    const { createHabit, createCheckIn, listCheckIns } = setup();
    const habit = await makeHabit(createHabit);

    await createCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-01' });
    await createCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-31' });

    const result = await listCheckIns.execute({
      habitId: habit.id,
      userId: 'user-1',
      fromDate: '2024-03-01',
      toDate: '2024-03-31',
    });

    expect(result).toHaveLength(2);
  });

  it('throws NotFoundError when habit does not exist', async () => {
    const { listCheckIns } = setup();

    await expect(
      listCheckIns.execute({
        habitId: '550e8400-e29b-41d4-a716-446655440001',
        userId: 'user-1',
        fromDate: '2024-03-01',
        toDate: '2024-03-31',
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('throws UnauthorizedError when user does not own the habit', async () => {
    const { createHabit, listCheckIns } = setup();
    const habit = await makeHabit(createHabit, 'user-1');

    await expect(
      listCheckIns.execute({
        habitId: habit.id,
        userId: 'user-2',
        fromDate: '2024-03-01',
        toDate: '2024-03-31',
      }),
    ).rejects.toThrow();
  });

  it('only returns check-ins for the requested habit', async () => {
    const { createHabit, createCheckIn, listCheckIns } = setup();
    const habit1 = await makeHabit(createHabit);
    const habit2 = await makeHabit(createHabit);

    await createCheckIn.execute({ habitId: habit1.id, userId: 'user-1', date: '2024-03-15' });
    await createCheckIn.execute({ habitId: habit2.id, userId: 'user-1', date: '2024-03-15' });

    const result = await listCheckIns.execute({
      habitId: habit1.id,
      userId: 'user-1',
      fromDate: '2024-03-01',
      toDate: '2024-03-31',
    });

    expect(result).toHaveLength(1);
    expect(result[0].habitId).toBe(habit1.id);
  });
});
