import { Habit } from '../entities/Habit';
import { HabitId } from '../value-objects/HabitId';
import { HabitName } from '../value-objects/HabitName';
import { Frequency } from '../value-objects/Frequency';
import { DomainError } from '../errors/DomainError';

const makeHabit = (overrides?: Partial<Parameters<typeof Habit.create>[0]>): Habit =>
  Habit.create({
    id: HabitId.create('550e8400-e29b-41d4-a716-446655440000'),
    userId: 'user-1',
    name: HabitName.create('Morning Run'),
    description: 'Run at least 2 km every morning',
    frequency: Frequency.daily(),
    ...overrides,
  });

describe('Habit entity', () => {
  it('creates a new habit with empty streak', () => {
    const habit = makeHabit();
    expect(habit.streak.current).toBe(0);
    expect(habit.streak.longest).toBe(0);
    expect(habit.completedDates).toHaveLength(0);
    expect(habit.isArchived).toBe(false);
  });

  it('marks a habit as completed and increments streak', () => {
    const habit = makeHabit();
    const today = new Date();
    habit.markCompleted(today);
    expect(habit.completedDates).toHaveLength(1);
    expect(habit.streak.current).toBe(1);
  });

  it('rejects duplicate completions on the same day', () => {
    const habit = makeHabit();
    habit.markCompleted(new Date());
    expect(() => habit.markCompleted(new Date())).toThrow(DomainError);
  });

  it('unmarks a completion and recalculates streak', () => {
    const habit = makeHabit();
    const today = new Date();
    habit.markCompleted(today);
    habit.unmarkCompleted(today);
    expect(habit.completedDates).toHaveLength(0);
    expect(habit.streak.current).toBe(0);
  });

  it('archives the habit', () => {
    const habit = makeHabit();
    habit.archive();
    expect(habit.isArchived).toBe(true);
  });

  it('prevents completing an archived habit', () => {
    const habit = makeHabit();
    habit.archive();
    expect(() => habit.markCompleted(new Date())).toThrow(DomainError);
  });

  it('prevents double-archiving', () => {
    const habit = makeHabit();
    habit.archive();
    expect(() => habit.archive()).toThrow(DomainError);
  });

  it('renames the habit', () => {
    const habit = makeHabit();
    habit.rename(HabitName.create('Evening Run'));
    expect(habit.name.value).toBe('Evening Run');
  });
});
