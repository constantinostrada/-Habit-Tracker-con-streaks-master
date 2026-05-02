import type { NextRequest } from 'next/server';
import {
  makeCreateHabitUseCase,
  makeListHabitsUseCase,
} from '../../../infrastructure/container/container';
import {
  successResponse,
  createdResponse,
  errorResponse,
  handleError,
} from '../../../interfaces/http/helpers/apiResponse';
import { parseUserId } from '../../../interfaces/http/helpers/parseUserId';
import type { CreateHabitInputDto } from '../../../application/dtos/HabitDto';

/**
 * GET /api/habits
 * Lists all habits for the authenticated user.
 * Query param: ?dueToday=true to filter to habits due today.
 */
export async function GET(request: NextRequest): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    const onlyDueToday = request.nextUrl.searchParams.get('dueToday') === 'true';

    const useCase = makeListHabitsUseCase();
    const habits = await useCase.execute({ userId, onlyDueToday });

    return successResponse(habits);
  } catch (error) {
    return handleError(error);
  }
}

/**
 * POST /api/habits
 * Creates a new habit for the authenticated user.
 *
 * Body:
 * {
 *   "name": "Read for 20 minutes",
 *   "description": "Read non-fiction before bed",
 *   "frequencyType": "daily" | "weekly" | "custom",
 *   "daysOfWeek": [1, 3, 5]   // only for "custom"
 * }
 */
export async function POST(request: NextRequest): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    const body = (await request.json()) as Partial<CreateHabitInputDto>;

    if (!body.name) return errorResponse('Field "name" is required.', 400);
    if (!body.frequencyType) return errorResponse('Field "frequencyType" is required.', 400);

    const dto: CreateHabitInputDto = {
      userId,
      name: body.name,
      description: body.description ?? '',
      frequencyType: body.frequencyType,
      daysOfWeek: body.daysOfWeek,
    };

    const useCase = makeCreateHabitUseCase();
    const habit = await useCase.execute(dto);

    return createdResponse(habit);
  } catch (error) {
    return handleError(error);
  }
}
