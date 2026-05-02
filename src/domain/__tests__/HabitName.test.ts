import { HabitName } from '../value-objects/HabitName';
import { DomainError } from '../errors/DomainError';

describe('HabitName value object', () => {
  it('creates a valid name', () => {
    const name = HabitName.create('Morning Run');
    expect(name.value).toBe('Morning Run');
  });

  it('trims whitespace', () => {
    const name = HabitName.create('  Yoga  ');
    expect(name.value).toBe('Yoga');
  });

  it('rejects names that are too short', () => {
    expect(() => HabitName.create('X')).toThrow(DomainError);
  });

  it('rejects names that are too long', () => {
    expect(() => HabitName.create('A'.repeat(101))).toThrow(DomainError);
  });

  it('checks equality by value', () => {
    const a = HabitName.create('Running');
    const b = HabitName.create('Running');
    expect(a.equals(b)).toBe(true);
  });
});
