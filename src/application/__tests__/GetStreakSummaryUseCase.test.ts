import { CreateHabitUseCase } from '../use-cases/CreateHabitUseCase';
import { MarkHabitCompletedUseCase } from '../use-cases/MarkHabitCompletedUseCase';
import { GetStreakSummaryUseCase } from '../use-cases/GetStreakSummaryUseCase';
import { InMemoryHabitRepository } from '../../infrastructure/repositories/InMemoryHabitRepository';
import { UuidGenerator } from '../../infrastructure/id/UuidGenerator';

describe('GetStreakSummaryUseCase', () => {
  it('returns zeroed summary when user has no habits', async () => {
    const repo = new InMemoryHabitRepository();
    const useCase = new GetStreakSummaryUseCase(repo);

    const summary = await useCase.execute({ userId: 'user-1' });

    expect(summary.totalHabits).toBe(0);
    expect(summary.completedToday).toBe(0);
    expect(summary.topStreakHabit).toBeNull();
  });

  it('returns correct summary with completed habits', async () => {
    const repo = new InMemoryHabitRepository();
    const idGen = new UuidGenerator();
    const createUseCase = new CreateHabitUseCase(repo, idGen);
    const markUseCase = new MarkHabitCompletedUseCase(repo);
    const summaryUseCase = new GetStreakSummaryUseCase(repo);

    const h1 = await createUseCase.execute({
      userId: 'user-1',
      name: 'Morning Run',
      description: '',
      frequencyType: 'daily',
      color: '#E74C3C',
      icon: '🏃',
    });

    await createUseCase.execute({
      userId: 'user-1',
      name: 'Evening Yoga',
      description: '',
      frequencyType: 'daily',
      color: '#27AE60',
      icon: '🧘',
    });

    await markUseCase.execute({ habitId: h1.id, userId: 'user-1' });

    const summary = await summaryUseCase.execute({ userId: 'user-1' });

    expect(summary.totalHabits).toBe(2);
    expect(summary.completedToday).toBe(1);
    expect(summary.highestCurrentStreak).toBe(1);
    expect(summary.topStreakHabit?.name).toBe('Morning Run');
  });
});
