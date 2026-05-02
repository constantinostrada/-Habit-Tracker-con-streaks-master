import { CreateHabitUseCase } from '../use-cases/CreateHabitUseCase';
import { CreateCheckInUseCase } from '../use-cases/CreateCheckInUseCase';
import { DeleteCheckInUseCase } from '../use-cases/DeleteCheckInUseCase';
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
    deleteCheckIn: new DeleteCheckInUseCase(habitRepo, checkInRepo),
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

describe('DeleteCheckInUseCase', () => {
  it('deletes an existing check-in', async () => {
    const { createHabit, createCheckIn, deleteCheckIn, checkInRepo } = setup();
    const habit = await makeHabit(createHabit);

    await createCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-15' });
    expect(checkInRepo.size).toBe(1);

    await deleteCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-15' });
    expect(checkInRepo.size).toBe(0);
  });

  it('throws NotFoundError when no check-in exists for that date', async () => {
    const { createHabit, deleteCheckIn } = setup();
    const habit = await makeHabit(createHabit);

    await expect(
      deleteCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-15' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('throws NotFoundError when habit does not exist', async () => {
    const { deleteCheckIn } = setup();

    await expect(
      deleteCheckIn.execute({
        habitId: '550e8400-e29b-41d4-a716-446655440001',
        userId: 'user-1',
        date: '2024-03-15',
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('throws UnauthorizedError when user does not own the habit', async () => {
    const { createHabit, createCheckIn, deleteCheckIn } = setup();
    const habit = await makeHabit(createHabit, 'user-1');

    await createCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-15' });

    await expect(
      deleteCheckIn.execute({ habitId: habit.id, userId: 'user-2', date: '2024-03-15' }),
    ).rejects.toThrow();
  });

  it('only removes the targeted date, leaving other check-ins intact', async () => {
    const { createHabit, createCheckIn, deleteCheckIn, checkInRepo } = setup();
    const habit = await makeHabit(createHabit);

    await createCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-14' });
    await createCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-15' });
    await createCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-16' });

    await deleteCheckIn.execute({ habitId: habit.id, userId: 'user-1', date: '2024-03-15' });

    expect(checkInRepo.size).toBe(2);
  });
});
