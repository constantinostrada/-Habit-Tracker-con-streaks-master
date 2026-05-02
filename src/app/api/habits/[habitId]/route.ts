import type { NextRequest } from 'next/server';
import {
  makeGetHabitUseCase,
  makeUpdateHabitUseCase,
  makeArchiveHabitUseCase,
  makeDeleteHabitUseCase,
} from '../../../../infrastructure/container/container';
import {
  successResponse,
  noContentResponse,
  errorResponse,
  handleError,
} from '../../../../interfaces/http/helpers/apiResponse';
import { parseUserId } from '../../../../interfaces/http/helpers/parseUserId';
import type { UpdateHabitDto } from '../../../../application/dtos/HabitDto';

type RouteContext = { params: { habitId: string } };

/**
 * GET /api/habits/:habitId
 */
export async function GET(request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    const useCase = makeGetHabitUseCase();
    const habit = await useCase.execute({ habitId: params.habitId, userId });

    return successResponse(habit);
  } catch (error) {
    return handleError(error);
  }
}

/**
 * PATCH /api/habits/:habitId
 * Partially update a habit.
 *
 * Body (all fields optional):
 * {
 *   "name": "New name",
 *   "description": "Updated description",
 *   "color": "#00FF00",
 *   "icon": "🏃",
 *   "reminderTime": "09:00"   // pass null to remove
 * }
 */
export async function PATCH(request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    const body = (await request.json()) as Partial<UpdateHabitDto>;

    const updateInput: UpdateHabitDto = {
      habitId: params.habitId,
      userId,
    };
    if (body.name !== undefined) updateInput.name = body.name;
    if (body.description !== undefined) updateInput.description = body.description;
    if (body.color !== undefined) updateInput.color = body.color;
    if (body.icon !== undefined) updateInput.icon = body.icon;
    if (body.reminderTime !== undefined) updateInput.reminderTime = body.reminderTime;

    const useCase = makeUpdateHabitUseCase();
    const habit = await useCase.execute(updateInput);

    return successResponse(habit);
  } catch (error) {
    return handleError(error);
  }
}

/**
 * DELETE /api/habits/:habitId
 * Permanently removes the habit.
 */
export async function DELETE(request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    const useCase = makeDeleteHabitUseCase();
    await useCase.execute({ habitId: params.habitId, userId });

    return noContentResponse();
  } catch (error) {
    return handleError(error);
  }
}

/**
 * POST /api/habits/:habitId?action=archive
 * Archives (soft-deletes) the habit.
 */
export async function POST(request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    const action = request.nextUrl.searchParams.get('action');
    if (action !== 'archive') {
      return errorResponse('Unknown action. Use ?action=archive', 400);
    }

    const useCase = makeArchiveHabitUseCase();
    const habit = await useCase.execute({ habitId: params.habitId, userId });

    return successResponse(habit);
  } catch (error) {
    return handleError(error);
  }
}
