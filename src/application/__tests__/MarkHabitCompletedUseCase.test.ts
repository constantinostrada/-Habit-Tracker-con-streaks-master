import { CreateHabitUseCase } from '../use-cases/CreateHabitUseCase';
import { MarkHabitCompletedUseCase } from '../use-cases/MarkHabitCompletedUseCase';
import { InMemoryHabitRepository } from '../../infrastructure/repositories/InMemoryHabitRepository';
import { UuidGenerator } from '../../infrastructure/id/UuidGenerator';

async function setup(): Promise<{
  habitRepo: InMemoryHabitRepository;
  createUseCase: CreateHabitUseCase;
  markUseCase: MarkHabitCompletedUseCase;
}> {
  const habitRepo = new InMemoryHabitRepository();
  const idGen = new UuidGenerator();
  return {
    habitRepo,
    createUseCase: new CreateHabitUseCase(habitRepo, idGen),
    markUseCase: new MarkHabitCompletedUseCase(habitRepo),
  };
}

describe('MarkHabitCompletedUseCase', () => {
  it('marks a habit as completed and updates the streak', async () => {
    const { createUseCase, markUseCase } = await setup();

    const created = await createUseCase.execute({
      userId: 'user-1',
      name: 'Read 20 min',
      description: '',
      frequencyType: 'daily',
      color: '#4A90E2',
      icon: '📖',
    });

    const updated = await markUseCase.execute({
      habitId: created.id,
      userId: 'user-1',
    });

    expect(updated.completedDates).toHaveLength(1);
    expect(updated.streak.current).toBe(1);
    expect(updated.streak.isActive).toBe(true);
  });

  it('throws when habit is not found', async () => {
    const { markUseCase } = await setup();

    await expect(
      markUseCase.execute({
        habitId: '550e8400-e29b-41d4-a716-446655440001',
        userId: 'user-1',
      }),
    ).rejects.toThrow('not found');
  });

  it('throws when user does not own the habit', async () => {
    const { createUseCase, markUseCase } = await setup();

    const created = await createUseCase.execute({
      userId: 'user-1',
      name: 'Yoga',
      description: '',
      frequencyType: 'daily',
      color: '#27AE60',
      icon: '🧘',
    });

    await expect(
      markUseCase.execute({
        habitId: created.id,
        userId: 'user-2',
      }),
    ).rejects.toThrow();
  });
});
