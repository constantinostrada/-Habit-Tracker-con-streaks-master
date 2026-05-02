import { Habit } from '../entities/Habit';
import { HabitId } from '../value-objects/HabitId';
import { HabitName } from '../value-objects/HabitName';
import { HabitFrequency } from '../value-objects/HabitFrequency';
import { DomainError } from '../errors/DomainError';

const makeHabit = (overrides?: Partial<Parameters<typeof Habit.create>[0]>): Habit =>
  Habit.create({
    id: HabitId.create('550e8400-e29b-41d4-a716-446655440000'),
    userId: 'user-1',
    name: HabitName.create('Morning Run'),
    description: 'Run at least 2 km every morning',
    frequency: HabitFrequency.daily(),
    color: '#FF5733',
    icon: '🏃',
    ...overrides,
  });

describe('Habit entity', () => {
  it('creates a new habit with empty streak and no archivedAt', () => {
    const habit = makeHabit();
    expect(habit.streak.current).toBe(0);
    expect(habit.streak.longest).toBe(0);
    expect(habit.completedDates).toHaveLength(0);
    expect(habit.isArchived).toBe(false);
    expect(habit.archivedAt).toBeUndefined();
  });

  it('stores color and icon', () => {
    const habit = makeHabit({ color: '#00FF00', icon: '⭐' });
    expect(habit.color).toBe('#00FF00');
    expect(habit.icon).toBe('⭐');
  });

  it('stores an optional reminderTime', () => {
    const habit = makeHabit({ reminderTime: '07:30' });
    expect(habit.reminderTime).toBe('07:30');
  });

  it('has undefined reminderTime when not provided', () => {
    const habit = makeHabit();
    expect(habit.reminderTime).toBeUndefined();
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

  it('archives the habit and sets archivedAt timestamp', () => {
    const before = new Date();
    const habit = makeHabit();
    habit.archive();
    const after = new Date();

    expect(habit.isArchived).toBe(true);
    expect(habit.archivedAt).toBeDefined();
    expect(habit.archivedAt!.getTime()).toBeGreaterThanOrEqual(before.getTime());
    expect(habit.archivedAt!.getTime()).toBeLessThanOrEqual(after.getTime());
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

  it('updates color', () => {
    const habit = makeHabit();
    habit.updateColor('#AABBCC');
    expect(habit.color).toBe('#AABBCC');
  });

  it('updates icon', () => {
    const habit = makeHabit();
    habit.updateIcon('🌙');
    expect(habit.icon).toBe('🌙');
  });

  it('updates reminderTime with a valid HH:MM value', () => {
    const habit = makeHabit();
    habit.updateReminderTime('09:45');
    expect(habit.reminderTime).toBe('09:45');
  });

  it('clears reminderTime when passed undefined', () => {
    const habit = makeHabit({ reminderTime: '08:00' });
    habit.updateReminderTime(undefined);
    expect(habit.reminderTime).toBeUndefined();
  });

  it('rejects an invalid reminderTime format', () => {
    const habit = makeHabit();
    expect(() => habit.updateReminderTime('25:00')).toThrow(DomainError);
    expect(() => habit.updateReminderTime('8:30')).toThrow(DomainError);
    expect(() => habit.updateReminderTime('not-a-time')).toThrow(DomainError);
  });

  it('prevents updating an archived habit', () => {
    const habit = makeHabit();
    habit.archive();
    expect(() => habit.rename(HabitName.create('New Name'))).toThrow(DomainError);
    expect(() => habit.updateColor('#000')).toThrow(DomainError);
  });
});
