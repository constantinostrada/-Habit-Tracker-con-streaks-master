import { InMemoryHabitRepository } from '../repositories/InMemoryHabitRepository';
import { Habit } from '../../domain/entities/Habit';
import { HabitId } from '../../domain/value-objects/HabitId';
import { HabitName } from '../../domain/value-objects/HabitName';
import { Frequency } from '../../domain/value-objects/Frequency';

const makeHabit = (id = '550e8400-e29b-41d4-a716-446655440000', userId = 'user-1'): Habit =>
  Habit.create({
    id: HabitId.create(id),
    userId,
    name: HabitName.create('Test Habit'),
    description: 'A test habit',
    frequency: Frequency.daily(),
  });

describe('InMemoryHabitRepository', () => {
  let repo: InMemoryHabitRepository;

  beforeEach(() => {
    repo = new InMemoryHabitRepository();
  });

  it('saves and retrieves a habit by id', async () => {
    const habit = makeHabit();
    await repo.save(habit);

    const found = await repo.findById(habit.id);
    expect(found).not.toBeNull();
    expect(found?.id.value).toBe(habit.id.value);
    expect(found?.name.value).toBe('Test Habit');
  });

  it('returns null for unknown id', async () => {
    const result = await repo.findById(HabitId.create('550e8400-e29b-41d4-a716-446655440099'));
    expect(result).toBeNull();
  });

  it('finds all habits by userId', async () => {
    await repo.save(makeHabit('550e8400-e29b-41d4-a716-446655440001', 'user-1'));
    await repo.save(makeHabit('550e8400-e29b-41d4-a716-446655440002', 'user-1'));
    await repo.save(makeHabit('550e8400-e29b-41d4-a716-446655440003', 'user-2'));

    const user1Habits = await repo.findAllByUserId('user-1');
    expect(user1Habits).toHaveLength(2);

    const user2Habits = await repo.findAllByUserId('user-2');
    expect(user2Habits).toHaveLength(1);
  });

  it('deletes a habit', async () => {
    const habit = makeHabit();
    await repo.save(habit);
    await repo.delete(habit.id);

    const found = await repo.findById(habit.id);
    expect(found).toBeNull();
  });

  it('overwrites when saving an existing id', async () => {
    const habit = makeHabit();
    await repo.save(habit);

    habit.markCompleted(new Date());
    await repo.save(habit);

    const found = await repo.findById(habit.id);
    expect(found?.completedDates).toHaveLength(1);
  });
});
