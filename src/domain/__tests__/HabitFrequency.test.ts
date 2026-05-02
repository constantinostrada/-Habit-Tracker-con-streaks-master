import { HabitFrequency } from '../value-objects/HabitFrequency';
import { DomainError } from '../errors/DomainError';

describe('HabitFrequency value object', () => {
  describe('daily', () => {
    it('creates a daily frequency', () => {
      const f = HabitFrequency.daily();
      expect(f.type).toBe('daily');
      expect(f.target).toBe(0);
    });

    it('is due every day', () => {
      const f = HabitFrequency.daily();
      expect(f.isDueOn(new Date(2024, 0, 1))).toBe(true); // Monday
      expect(f.isDueOn(new Date(2024, 0, 7))).toBe(true); // Sunday
    });
  });

  describe('weekly_count', () => {
    it('creates a weekly_count frequency with a valid count', () => {
      const f = HabitFrequency.weeklyCount(3);
      expect(f.type).toBe('weekly_count');
      expect(f.target).toBe(3);
    });

    it('accepts boundary values 1 and 7', () => {
      expect(() => HabitFrequency.weeklyCount(1)).not.toThrow();
      expect(() => HabitFrequency.weeklyCount(7)).not.toThrow();
    });

    it('rejects count below 1', () => {
      expect(() => HabitFrequency.weeklyCount(0)).toThrow(DomainError);
    });

    it('rejects count above 7', () => {
      expect(() => HabitFrequency.weeklyCount(8)).toThrow(DomainError);
    });

    it('rejects non-integer count', () => {
      expect(() => HabitFrequency.weeklyCount(2.5)).toThrow(DomainError);
    });

    it('returns periodDays of 7', () => {
      const f = HabitFrequency.weeklyCount(3);
      expect(f.periodDays()).toBe(7);
    });
  });

  describe('specific_days', () => {
    it('creates a specific_days frequency with valid days', () => {
      const f = HabitFrequency.specificDays([1, 3, 5]);
      expect(f.type).toBe('specific_days');
      expect(f.target).toEqual([1, 3, 5]);
    });

    it('deduplicates and sorts the days array', () => {
      const f = HabitFrequency.specificDays([5, 1, 3, 1]);
      expect(f.target).toEqual([1, 3, 5]);
    });

    it('rejects an empty days array', () => {
      expect(() => HabitFrequency.specificDays([])).toThrow(DomainError);
    });

    it('rejects day values below 0', () => {
      expect(() => HabitFrequency.specificDays([-1, 1])).toThrow(DomainError);
    });

    it('rejects day values above 6', () => {
      expect(() => HabitFrequency.specificDays([7])).toThrow(DomainError);
    });

    it('is due only on configured days', () => {
      const f = HabitFrequency.specificDays([1, 3, 5]); // Mon, Wed, Fri
      const monday = new Date(2024, 0, 1); // Jan 1 2024 = Monday (day 1)
      const tuesday = new Date(2024, 0, 2);
      expect(f.isDueOn(monday)).toBe(true);
      expect(f.isDueOn(tuesday)).toBe(false);
    });

    it('returns periodDays of 1', () => {
      const f = HabitFrequency.specificDays([1, 3]);
      expect(f.periodDays()).toBe(1);
    });
  });

  describe('reconstitute', () => {
    it('reconstitutes a daily frequency', () => {
      const f = HabitFrequency.reconstitute('daily', 0);
      expect(f.type).toBe('daily');
    });

    it('reconstitutes a weekly_count frequency', () => {
      const f = HabitFrequency.reconstitute('weekly_count', 4);
      expect(f.type).toBe('weekly_count');
      expect(f.target).toBe(4);
    });

    it('reconstitutes a specific_days frequency', () => {
      const f = HabitFrequency.reconstitute('specific_days', [2, 4]);
      expect(f.type).toBe('specific_days');
      expect(f.target).toEqual([2, 4]);
    });

    it('throws for unknown frequency type', () => {
      expect(() =>
        HabitFrequency.reconstitute('unknown' as never, 0),
      ).toThrow(DomainError);
    });
  });

  describe('equals', () => {
    it('returns true for equal daily frequencies', () => {
      expect(HabitFrequency.daily().equals(HabitFrequency.daily())).toBe(true);
    });

    it('returns true for equal weekly_count frequencies', () => {
      expect(
        HabitFrequency.weeklyCount(3).equals(HabitFrequency.weeklyCount(3)),
      ).toBe(true);
    });

    it('returns false for different weekly_count values', () => {
      expect(
        HabitFrequency.weeklyCount(3).equals(HabitFrequency.weeklyCount(4)),
      ).toBe(false);
    });

    it('returns true for equal specific_days frequencies', () => {
      expect(
        HabitFrequency.specificDays([1, 3]).equals(HabitFrequency.specificDays([1, 3])),
      ).toBe(true);
    });

    it('returns false for different specific_days arrays', () => {
      expect(
        HabitFrequency.specificDays([1, 3]).equals(HabitFrequency.specificDays([1, 4])),
      ).toBe(false);
    });

    it('returns false across different types', () => {
      expect(HabitFrequency.daily().equals(HabitFrequency.weeklyCount(1))).toBe(false);
    });
  });
});
