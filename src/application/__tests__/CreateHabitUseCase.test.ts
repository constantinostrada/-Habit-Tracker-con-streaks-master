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

  it('creates a daily habit and persists it', async () => {
    const dto = await useCase.execute({
      userId: 'user-1',
      name: 'Morning Meditation',
      description: '10 minutes of mindfulness',
      frequencyType: 'daily',
      color: '#4A90E2',
      icon: '🧘',
    });

    expect(dto.name).toBe('Morning Meditation');
    expect(dto.userId).toBe('user-1');
    expect(dto.frequencyType).toBe('daily');
    expect(dto.streak.current).toBe(0);
    expect(dto.archivedAt).toBeNull();
    expect(dto.color).toBe('#4A90E2');
    expect(dto.icon).toBe('🧘');
    expect(habitRepo.size).toBe(1);
  });

  it('creates a weekly_count habit', async () => {
    const dto = await useCase.execute({
      userId: 'user-1',
      name: 'Gym Session',
      description: 'Strength training',
      frequencyType: 'weekly_count',
      frequencyTarget: 3,
      color: '#E74C3C',
      icon: '💪',
    });

    expect(dto.frequencyType).toBe('weekly_count');
    expect(dto.frequencyTarget).toBe(3);
  });

  it('creates a specific_days habit', async () => {
    const dto = await useCase.execute({
      userId: 'user-1',
      name: 'Yoga',
      description: 'Morning yoga',
      frequencyType: 'specific_days',
      frequencyTarget: [1, 3, 5],
      color: '#27AE60',
      icon: '🧘',
    });

    expect(dto.frequencyType).toBe('specific_days');
    expect(dto.frequencyTarget).toEqual([1, 3, 5]);
  });

  it('stores the reminderTime when provided', async () => {
    const dto = await useCase.execute({
      userId: 'user-1',
      name: 'Read Books',
      description: 'Read before sleep',
      frequencyType: 'daily',
      color: '#8E44AD',
      icon: '📚',
      reminderTime: '21:00',
    });

    expect(dto.reminderTime).toBe('21:00');
  });

  it('rejects an invalid habit name', async () => {
    await expect(
      useCase.execute({
        userId: 'user-1',
        name: 'X',
        description: '',
        frequencyType: 'daily',
        color: '#000',
        icon: '🔴',
      }),
    ).rejects.toThrow();
  });

  it('rejects weekly_count with invalid target', async () => {
    await expect(
      useCase.execute({
        userId: 'user-1',
        name: 'Exercise',
        description: '',
        frequencyType: 'weekly_count',
        frequencyTarget: 8, // out of range
        color: '#000',
        icon: '🏋️',
      }),
    ).rejects.toThrow();
  });

  it('rejects specific_days with invalid day numbers', async () => {
    await expect(
      useCase.execute({
        userId: 'user-1',
        name: 'Walk',
        description: '',
        frequencyType: 'specific_days',
        frequencyTarget: [7], // 7 is invalid (0-6 only)
        color: '#000',
        icon: '🚶',
      }),
    ).rejects.toThrow();
  });
});
