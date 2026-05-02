import { StreakCalculatorService } from '../../domain/services/StreakCalculatorService';
import type { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import type { GetStreakSummaryInputDto, StreakSummaryDto } from '../dtos/StreakDto';

/**
 * GetStreakSummaryUseCase — aggregates streak statistics across all habits for a user.
 */
export class GetStreakSummaryUseCase {
  private readonly streakCalculator = new StreakCalculatorService();

  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: GetStreakSummaryInputDto): Promise<StreakSummaryDto> {
    // Include archived habits so that longest-streak stats remain accurate
    const habits = await this.habitRepository.findAllByUser(dto.userId, true);
    const summary = this.streakCalculator.computeSummary(habits);
    const topHabit = this.streakCalculator.findTopStreakHabit(
      habits.filter((h) => !h.isArchived),
    );

    return {
      userId: dto.userId,
      totalHabits: summary.totalHabits,
      completedToday: summary.completedToday,
      highestCurrentStreak: summary.highestCurrentStreak,
      highestLongestStreak: summary.highestLongestStreak,
      averageCurrentStreak: summary.averageCurrentStreak,
      topStreakHabit: topHabit
        ? {
            id: topHabit.id.value,
            name: topHabit.name.value,
            currentStreak: topHabit.streak.current,
          }
        : null,
    };
  }
}
