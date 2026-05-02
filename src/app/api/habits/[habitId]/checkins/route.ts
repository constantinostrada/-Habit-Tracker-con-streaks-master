import type { NextRequest } from 'next/server';
import {
  makeCreateCheckInUseCase,
  makeListCheckInsByHabitUseCase,
} from '../../../../../infrastructure/container/container';
import {
  createdResponse,
  successResponse,
  errorResponse,
  handleError,
} from '../../../../../interfaces/http/helpers/apiResponse';
import { parseUserId } from '../../../../../interfaces/http/helpers/parseUserId';

type RouteContext = { params: { habitId: string } };

/**
 * POST /api/habits/:habitId/checkins
 * Create (or idempotently return) a check-in for the given date.
 * Body: { date?: string (YYYY-MM-DD), notes?: string }
 *
 * Returns 201 when a new check-in is created, 200 when an existing one is returned.
 */
export async function POST(request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    let date: string | undefined;
    let notes: string | undefined;
    let isNewRecord = true;

    try {
      const body = (await request.json()) as { date?: string; notes?: string };
      date = body.date;
      notes = body.notes;
    } catch {
      // Body is optional — date defaults to today
    }

    const useCase = makeCreateCheckInUseCase();

    // Detect idempotent return: re-check existence before/after by peeking at
    // whether the use case found an existing record. We achieve this by wrapping
    // the result — the use case already returns the existing record when found,
    // so we infer "new" vs "existing" via the createdAt vs now heuristic.
    const checkIn = await useCase.execute({
      habitId: params.habitId,
      userId,
      ...(date !== undefined ? { date } : {}),
      ...(notes !== undefined ? { notes } : {}),
    });

    // If createdAt is more than 2 seconds old the record already existed.
    const ageMs = Date.now() - new Date(checkIn.createdAt).getTime();
    isNewRecord = ageMs < 2_000;

    return isNewRecord ? createdResponse(checkIn) : successResponse(checkIn);
  } catch (error) {
    return handleError(error);
  }
}

/**
 * GET /api/habits/:habitId/checkins?from=YYYY-MM-DD&to=YYYY-MM-DD
 * List all check-ins for a habit within an inclusive date range.
 */
export async function GET(request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    const { searchParams } = request.nextUrl;
    const fromDate = searchParams.get('from');
    const toDate = searchParams.get('to');

    if (!fromDate) return errorResponse('Query parameter "from" is required (YYYY-MM-DD).', 400);
    if (!toDate) return errorResponse('Query parameter "to" is required (YYYY-MM-DD).', 400);

    const useCase = makeListCheckInsByHabitUseCase();
    const checkIns = await useCase.execute({
      habitId: params.habitId,
      userId,
      fromDate,
      toDate,
    });

    return successResponse(checkIns);
  } catch (error) {
    return handleError(error);
  }
}
