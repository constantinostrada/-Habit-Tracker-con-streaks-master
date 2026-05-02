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
import type { CreateHabitDto } from '../../../application/dtos/HabitDto';

/**
 * GET /api/habits
 * Lists all habits for the authenticated user.
 *
 * Query params:
 *   ?includeArchived=true  — include archived habits
 *   ?dueToday=true         — filter to habits due today
 */
export async function GET(request: NextRequest): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    const { searchParams } = request.nextUrl;
    const includeArchived = searchParams.get('includeArchived') === 'true';
    const onlyDueToday = searchParams.get('dueToday') === 'true';

    const useCase = makeListHabitsUseCase();
    const habits = await useCase.execute({ userId, includeArchived, onlyDueToday });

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
 *   "frequencyType": "daily" | "weekly_count" | "specific_days",
 *   "frequencyTarget": 3,          // for weekly_count (1–7)
 *   "frequencyTarget": [1, 3, 5],  // for specific_days
 *   "color": "#FF5733",
 *   "icon": "📚",
 *   "reminderTime": "08:30"        // optional, HH:MM
 * }
 */
export async function POST(request: NextRequest): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    const body = (await request.json()) as Partial<CreateHabitDto>;

    if (!body.name) return errorResponse('Field "name" is required.', 400);
    if (!body.frequencyType) return errorResponse('Field "frequencyType" is required.', 400);
    if (!body.color) return errorResponse('Field "color" is required.', 400);
    if (!body.icon) return errorResponse('Field "icon" is required.', 400);

    const dto: CreateHabitDto = {
      userId,
      name: body.name,
      description: body.description ?? '',
      frequencyType: body.frequencyType,
      color: body.color,
      icon: body.icon,
    };
    if (body.frequencyTarget !== undefined) {
      dto.frequencyTarget = body.frequencyTarget;
    }
    if (body.reminderTime !== undefined) {
      dto.reminderTime = body.reminderTime;
    }

    const useCase = makeCreateHabitUseCase();
    const habit = await useCase.execute(dto);

    return createdResponse(habit);
  } catch (error) {
    return handleError(error);
  }
}
