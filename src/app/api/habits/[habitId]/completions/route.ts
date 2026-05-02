import type { NextRequest } from 'next/server';
import {
  makeMarkHabitCompletedUseCase,
  makeUnmarkHabitCompletedUseCase,
} from '../../../../../infrastructure/container/container';
import {
  successResponse,
  errorResponse,
  handleError,
} from '../../../../../interfaces/http/helpers/apiResponse';
import { parseUserId } from '../../../../../interfaces/http/helpers/parseUserId';

type RouteContext = { params: { habitId: string } };

/**
 * POST /api/habits/:habitId/completions
 * Marks the habit as completed. Body: { date?: string }
 */
export async function POST(request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    let date: string | undefined;
    try {
      const body = (await request.json()) as { date?: string };
      date = body.date;
    } catch {
      // Body is optional — default to today
    }

    const useCase = makeMarkHabitCompletedUseCase();
    const input = date !== undefined
      ? { habitId: params.habitId, userId, date }
      : { habitId: params.habitId, userId };
    const habit = await useCase.execute(input);

    return successResponse(habit);
  } catch (error) {
    return handleError(error);
  }
}

/**
 * DELETE /api/habits/:habitId/completions
 * Un-marks a completion. Body: { date: string } (required)
 */
export async function DELETE(request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    const body = (await request.json()) as { date?: string };
    if (!body.date) return errorResponse('Field "date" is required.', 400);

    const useCase = makeUnmarkHabitCompletedUseCase();
    const habit = await useCase.execute({ habitId: params.habitId, userId, date: body.date });

    return successResponse(habit);
  } catch (error) {
    return handleError(error);
  }
}
