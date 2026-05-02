/**
 * CheckInDto — output contract for CheckIn data crossing the application boundary.
 */
export interface CheckInDto {
  id: string;
  habitId: string;
  /** ISO-8601 date string at midnight UTC, e.g. "2024-06-15T00:00:00.000Z" */
  date: string;
  notes?: string | undefined;
  createdAt: string;
}

// ─── Input DTOs ───────────────────────────────────────────────────────────────

export interface CreateCheckInInputDto {
  habitId: string;
  userId: string;
  /**
   * YYYY-MM-DD string. Optional — defaults to today in UTC when omitted.
   * Normalised to midnight UTC before persistence.
   */
  date?: string | undefined;
  notes?: string | undefined;
}

export interface DeleteCheckInInputDto {
  habitId: string;
  userId: string;
  /** YYYY-MM-DD string identifying which check-in to remove. */
  date: string;
}

export interface ListCheckInsInputDto {
  habitId: string;
  userId: string;
  /** YYYY-MM-DD inclusive range start. */
  fromDate: string;
  /** YYYY-MM-DD inclusive range end. */
  toDate: string;
}
