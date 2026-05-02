import type { NextRequest } from 'next/server';
import { makeGetStreakSummaryUseCase } from '../../../infrastructure/container/container';
import {
  successResponse,
  errorResponse,
  handleError,
} from '../../../interfaces/http/helpers/apiResponse';
import { parseUserId } from '../../../interfaces/http/helpers/parseUserId';

/**
 * GET /api/streaks
 * Returns the aggregate streak summary for the authenticated user.
 */
export async function GET(request: NextRequest): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    const useCase = makeGetStreakSummaryUseCase();
    const summary = await useCase.execute({ userId });

    return successResponse(summary);
  } catch (error) {
    return handleError(error);
  }
}
