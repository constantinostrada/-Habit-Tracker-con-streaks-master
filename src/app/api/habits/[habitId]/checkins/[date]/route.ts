import type { NextRequest } from 'next/server';
import { makeDeleteCheckInUseCase } from '../../../../../../infrastructure/container/container';
import {
  noContentResponse,
  errorResponse,
  handleError,
} from '../../../../../../interfaces/http/helpers/apiResponse';
import { parseUserId } from '../../../../../../interfaces/http/helpers/parseUserId';

type RouteContext = { params: { habitId: string; date: string } };

/**
 * DELETE /api/habits/:habitId/checkins/:date
 * Remove the check-in for the given date (YYYY-MM-DD).
 * Returns 204 on success.
 */
export async function DELETE(request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    const useCase = makeDeleteCheckInUseCase();
    await useCase.execute({
      habitId: params.habitId,
      userId,
      date: params.date,
    });

    return noContentResponse();
  } catch (error) {
    return handleError(error);
  }
}
