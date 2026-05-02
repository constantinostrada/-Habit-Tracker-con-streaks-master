import { CreateHabitUseCase } from '../use-cases/CreateHabitUseCase';
import { InMemoryHabitRepository } from '../../infrastructure/repositories/InMemoryHabitRepository';
import { UuidGenerator } from '../../infrastructure/id/UuidGenerator';

describe('CreateHabitUseCase', () => {
  let habitRepo: InMemoryHabitRepository;
  let useCase: CreateHabitUseCase;

  beforeEach(() => {
    habitRepo = new InMemoryHabitRepository();
    useCase = new CreateHabitUseCase(habitRepo, new UuidGenerator());
  });

  it('creates a habit and persists it', async () => {
    const dto = await useCase.execute({
      userId: 'user-1',
      name: 'Morning Meditation',
      description: '10 minutes of mindfulness',
      frequencyType: 'daily',
    });

    expect(dto.name).toBe('Morning Meditation');
    expect(dto.userId).toBe('user-1');
    expect(dto.streak.current).toBe(0);
    expect(dto.isArchived).toBe(false);
    expect(habitRepo.size).toBe(1);
  });

  it('creates a custom-frequency habit', async () => {
    const dto = await useCase.execute({
      userId: 'user-1',
      name: 'Gym Session',
      description: 'Strength training',
      frequencyType: 'custom',
      daysOfWeek: [1, 3, 5],
    });

    expect(dto.frequency.type).toBe('custom');
    expect(dto.frequency.daysOfWeek).toEqual([1, 3, 5]);
  });

  it('rejects an invalid habit name', async () => {
    await expect(
      useCase.execute({
        userId: 'user-1',
        name: 'X',
        description: '',
        frequencyType: 'daily',
      }),
    ).rejects.toThrow();
  });
});
