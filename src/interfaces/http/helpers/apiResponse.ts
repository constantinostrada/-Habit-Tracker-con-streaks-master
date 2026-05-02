import { NextResponse } from 'next/server';
import { DomainError, NotFoundError, UnauthorizedError } from '../../../domain/errors/DomainError';
import { ConflictError } from '../../../application/use-cases/CreateCheckInUseCase';

/**
 * Thin helpers for building consistent JSON API responses.
 * HTTP status decisions live here — NOT in use cases.
 */

export function successResponse<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ success: true, data }, { status });
}

export function createdResponse<T>(data: T): NextResponse {
  return successResponse(data, 201);
}

export function noContentResponse(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

export function errorResponse(message: string, status = 500): NextResponse {
  return NextResponse.json({ success: false, error: message }, { status });
}

/**
 * Maps domain / application exceptions to appropriate HTTP status codes.
 * Keeps error-handling logic in one place.
 */
export function handleError(error: unknown): NextResponse {
  if (error instanceof NotFoundError) {
    return errorResponse(error.message, 404);
  }
  if (error instanceof UnauthorizedError) {
    return errorResponse(error.message, 403);
  }
  if (error instanceof ConflictError) {
    return errorResponse(error.message, 409);
  }
  if (error instanceof DomainError) {
    return errorResponse(error.message, 422);
  }
  if (error instanceof SyntaxError) {
    return errorResponse('Invalid JSON body.', 400);
  }

  console.error('[API] Unexpected error:', error);
  return errorResponse('An unexpected error occurred.', 500);
}
