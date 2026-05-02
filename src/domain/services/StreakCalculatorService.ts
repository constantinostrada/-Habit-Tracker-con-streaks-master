import type { Habit } from '../entities/Habit';

/**
 * StreakCalculatorService — Domain Service.
 *
 * Provides streak-related computations that span multiple habits or
 * require reasoning that doesn't belong to a single Habit entity.
 */
export class StreakCalculatorService {
  /**
   * Given a list of habits for a user, return the one with the highest
   * current streak (the "hero habit").
   */
  findTopStreakHabit(habits: Habit[]): Habit | null {
    if (habits.length === 0) return null;

    return habits.reduce<Habit>((best, current) => {
      return current.streak.current > best.streak.current ? current : best;
    }, habits[0]);
  }

  /**
   * Compute an aggregate streak summary across all habits for a user.
   */
  computeSummary(habits: Habit[]): StreakSummary {
    const active = habits.filter((h) => !h.isArchived);

    if (active.length === 0) {
      return {
        totalHabits: 0,
        completedToday: 0,
        highestCurrentStreak: 0,
        highestLongestStreak: 0,
        averageCurrentStreak: 0,
      };
    }

    const today = new Date();
    const completedToday = active.filter((h) => h.isCompletedOn(today)).length;
    const highestCurrentStreak = Math.max(...active.map((h) => h.streak.current));
    const highestLongestStreak = Math.max(...active.map((h) => h.streak.longest));
    const sumCurrent = active.reduce((acc, h) => acc + h.streak.current, 0);

    return {
      totalHabits: active.length,
      completedToday,
      highestCurrentStreak,
      highestLongestStreak,
      averageCurrentStreak: Math.round((sumCurrent / active.length) * 10) / 10,
    };
  }
}

export interface StreakSummary {
  totalHabits: number;
  completedToday: number;
  highestCurrentStreak: number;
  highestLongestStreak: number;
  averageCurrentStreak: number;
}
