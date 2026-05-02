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
import type { UpdateHabitInputDto } from '../../../../application/dtos/HabitDto';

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
 * Body: { name?: string; description?: string }
 */
export async function PATCH(request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const userId = parseUserId(request);
    if (!userId) return errorResponse('Missing X-User-Id header.', 401);

    const body = (await request.json()) as Partial<UpdateHabitInputDto>;

    const useCase = makeUpdateHabitUseCase();
    const habit = await useCase.execute({
      habitId: params.habitId,
      userId,
      name: body.name,
      description: body.description,
    });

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
 * POST /api/habits/:habitId/archive  — handled via the archive sub-route below,
 * but if called via this route with ?action=archive it also works:
 *
 * POST /api/habits/:habitId?action=archive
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
