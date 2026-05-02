/**
 * StreakSummaryDto — output contract for the user's aggregate streak overview.
 */
export interface StreakSummaryDto {
  userId: string;
  totalHabits: number;
  completedToday: number;
  highestCurrentStreak: number;
  highestLongestStreak: number;
  averageCurrentStreak: number;
  topStreakHabit: {
    id: string;
    name: string;
    currentStreak: number;
  } | null;
}

export interface GetStreakSummaryInputDto {
  userId: string;
}
