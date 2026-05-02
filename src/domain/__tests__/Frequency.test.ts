import { Frequency } from '../value-objects/Frequency';
import { DomainError } from '../errors/DomainError';

describe('Frequency value object', () => {
  describe('daily', () => {
    it('is due every day', () => {
      const f = Frequency.daily();
      // Test a Monday
      const monday = new Date(2024, 0, 1); // Jan 1 2024 = Monday
      expect(f.isDueOn(monday)).toBe(true);
    });
  });

  describe('custom', () => {
    it('is only due on configured days', () => {
      const f = Frequency.custom([1, 3, 5]); // Mon, Wed, Fri
      const monday = new Date(2024, 0, 1); // Jan 1 2024 = Monday (day 1)
      const tuesday = new Date(2024, 0, 2);
      expect(f.isDueOn(monday)).toBe(true);
      expect(f.isDueOn(tuesday)).toBe(false);
    });

    it('rejects empty days array', () => {
      expect(() => Frequency.custom([])).toThrow(DomainError);
    });

    it('rejects invalid day values', () => {
      expect(() => Frequency.custom([7])).toThrow(DomainError);
      expect(() => Frequency.custom([-1])).toThrow(DomainError);
    });
  });

  describe('reconstitute', () => {
    it('correctly restores a daily frequency', () => {
      const f = Frequency.reconstitute({ type: 'daily' });
      expect(f.type).toBe('daily');
    });

    it('correctly restores a custom frequency', () => {
      const f = Frequency.reconstitute({ type: 'custom', daysOfWeek: [2, 4] });
      expect(f.daysOfWeek).toEqual([2, 4]);
    });
  });
});
