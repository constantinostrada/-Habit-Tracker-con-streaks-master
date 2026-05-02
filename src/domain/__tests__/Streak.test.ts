import { Streak } from '../value-objects/Streak';
import { HabitFrequency } from '../value-objects/HabitFrequency';

const daily = HabitFrequency.daily();

/** Build a date N days ago from today (normalised to midnight). */
const daysAgo = (n: number): Date => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

describe('Streak value object', () => {
  it('starts at zero', () => {
    const streak = Streak.initial();
    expect(streak.current).toBe(0);
    expect(streak.longest).toBe(0);
    expect(streak.isActive).toBe(false);
  });

  it('calculates a streak of 1 when completed today', () => {
    const streak = Streak.initial().recalculate([daysAgo(0)], daily);
    expect(streak.current).toBe(1);
    expect(streak.longest).toBe(1);
  });

  it('calculates a streak of 3 for three consecutive days', () => {
    const dates = [daysAgo(2), daysAgo(1), daysAgo(0)];
    const streak = Streak.initial().recalculate(dates, daily);
    expect(streak.current).toBe(3);
    expect(streak.longest).toBe(3);
  });

  it('resets current streak when there is a gap', () => {
    // Completed 3 days ago and today — gap on day 1 and 2
    const dates = [daysAgo(3), daysAgo(0)];
    const streak = Streak.initial().recalculate(dates, daily);
    // Current streak = 1 (only today), longest = 1
    expect(streak.current).toBe(1);
  });

  it('preserves longest streak after a gap', () => {
    // First build a streak of 3
    const firstDates = [daysAgo(5), daysAgo(4), daysAgo(3)];
    const after3 = Streak.initial().recalculate(firstDates, daily);
    expect(after3.longest).toBe(3);

    // Then break it — now only 1 day
    const after1 = after3.recalculate([daysAgo(0)], daily);
    expect(after1.current).toBe(1);
    expect(after1.longest).toBe(3);
  });

  it('returns zero streak for empty dates', () => {
    const streak = Streak.initial().recalculate([], daily);
    expect(streak.current).toBe(0);
  });
});
