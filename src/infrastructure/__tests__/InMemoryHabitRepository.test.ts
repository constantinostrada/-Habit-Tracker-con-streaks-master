import { InMemoryHabitRepository } from '../repositories/InMemoryHabitRepository';
import { Habit } from '../../domain/entities/Habit';
import { HabitId } from '../../domain/value-objects/HabitId';
import { HabitName } from '../../domain/value-objects/HabitName';
import { HabitFrequency } from '../../domain/value-objects/HabitFrequency';

const makeHabit = (id = '550e8400-e29b-41d4-a716-446655440000', userId = 'user-1'): Habit =>
  Habit.create({
    id: HabitId.create(id),
    userId,
    name: HabitName.create('Test Habit'),
    description: 'A test habit',
    frequency: HabitFrequency.daily(),
    color: '#FF5733',
    icon: '⭐',
  });

describe('InMemoryHabitRepository', () => {
  let repo: InMemoryHabitRepository;

  beforeEach(() => {
    repo = new InMemoryHabitRepository();
  });

  it('creates and retrieves a habit by id + userId', async () => {
    const habit = makeHabit();
    await repo.create(habit);

    const found = await repo.findById(habit.id, 'user-1');
    expect(found).not.toBeNull();
    expect(found?.id.value).toBe(habit.id.value);
    expect(found?.name.value).toBe('Test Habit');
    expect(found?.color).toBe('#FF5733');
    expect(found?.icon).toBe('⭐');
  });

  it('returns null for unknown id', async () => {
    const result = await repo.findById(
      HabitId.create('550e8400-e29b-41d4-a716-446655440099'),
      'user-1',
    );
    expect(result).toBeNull();
  });

  it('returns null when userId does not match', async () => {
    const habit = makeHabit();
    await repo.create(habit);

    const result = await repo.findById(habit.id, 'user-2');
    expect(result).toBeNull();
  });

  it('finds all active habits by userId (excludes archived by default)', async () => {
    await repo.create(makeHabit('550e8400-e29b-41d4-a716-446655440001', 'user-1'));
    await repo.create(makeHabit('550e8400-e29b-41d4-a716-446655440002', 'user-1'));
    await repo.create(makeHabit('550e8400-e29b-41d4-a716-446655440003', 'user-2'));

    const user1Habits = await repo.findAllByUser('user-1');
    expect(user1Habits).toHaveLength(2);

    const user2Habits = await repo.findAllByUser('user-2');
    expect(user2Habits).toHaveLength(1);
  });

  it('excludes archived habits when includeArchived is false', async () => {
    const habit = makeHabit('550e8400-e29b-41d4-a716-446655440001', 'user-1');
    await repo.create(habit);

    habit.archive();
    await repo.archive(habit);

    const active = await repo.findAllByUser('user-1', false);
    expect(active).toHaveLength(0);
  });

  it('includes archived habits when includeArchived is true', async () => {
    const habit = makeHabit('550e8400-e29b-41d4-a716-446655440001', 'user-1');
    await repo.create(habit);

    habit.archive();
    await repo.archive(habit);

    const all = await repo.findAllByUser('user-1', true);
    expect(all).toHaveLength(1);
    expect(all[0].isArchived).toBe(true);
    expect(all[0].archivedAt).toBeDefined();
  });

  it('updates a habit via update()', async () => {
    const habit = makeHabit();
    await repo.create(habit);

    habit.markCompleted(new Date());
    await repo.update(habit);

    const found = await repo.findById(habit.id, 'user-1');
    expect(found?.completedDates).toHaveLength(1);
  });

  it('deletes a habit', async () => {
    const habit = makeHabit();
    await repo.create(habit);
    await repo.delete(habit.id);

    const found = await repo.findById(habit.id, 'user-1');
    expect(found).toBeNull();
  });

  it('serializes and restores frequency correctly for specific_days', async () => {
    const habit = Habit.create({
      id: HabitId.create('550e8400-e29b-41d4-a716-446655440010'),
      userId: 'user-1',
      name: HabitName.create('Yoga'),
      description: '',
      frequency: HabitFrequency.specificDays([1, 3, 5]),
      color: '#00FF00',
      icon: '🧘',
    });
    await repo.create(habit);

    const found = await repo.findById(habit.id, 'user-1');
    expect(found?.frequency.type).toBe('specific_days');
    expect(found?.frequency.target).toEqual([1, 3, 5]);
  });

  it('serializes and restores frequency correctly for weekly_count', async () => {
    const habit = Habit.create({
      id: HabitId.create('550e8400-e29b-41d4-a716-446655440011'),
      userId: 'user-1',
      name: HabitName.create('Gym'),
      description: '',
      frequency: HabitFrequency.weeklyCount(4),
      color: '#FF0000',
      icon: '💪',
    });
    await repo.create(habit);

    const found = await repo.findById(habit.id, 'user-1');
    expect(found?.frequency.type).toBe('weekly_count');
    expect(found?.frequency.target).toBe(4);
  });

  it('persists and restores reminderTime', async () => {
    const habit = Habit.create({
      id: HabitId.create('550e8400-e29b-41d4-a716-446655440020'),
      userId: 'user-1',
      name: HabitName.create('Read'),
      description: '',
      frequency: HabitFrequency.daily(),
      color: '#000',
      icon: '📚',
      reminderTime: '08:30',
    });
    await repo.create(habit);

    const found = await repo.findById(habit.id, 'user-1');
    expect(found?.reminderTime).toBe('08:30');
  });
});
