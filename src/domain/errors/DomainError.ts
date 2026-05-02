/**
 * DomainError — base class for all domain-layer exceptions.
 *
 * Thrown when an invariant is violated. Never carries HTTP status codes
 * or infrastructure details — those decisions belong in the interfaces layer.
 */
export class DomainError extends Error {
  readonly name: string = 'DomainError';

  constructor(message: string) {
    super(message);
    // Maintains proper stack trace in V8
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, DomainError);
    }
  }
}

/** Thrown when a requested resource does not exist. */
export class NotFoundError extends DomainError {
  override readonly name: string = 'NotFoundError';

  constructor(resource: string, id: string) {
    super(`${resource} with id "${id}" was not found.`);
  }
}

/** Thrown when a Habit cannot be found for the given id (and optional user scope). */
export class HabitNotFoundException extends NotFoundError {
  override readonly name: string = 'HabitNotFoundException';

  constructor(habitId: string) {
    super('Habit', habitId);
  }
}

/** Thrown when a user attempts an operation they are not allowed to perform. */
export class UnauthorizedError extends DomainError {
  override readonly name: string = 'UnauthorizedError';

  constructor(message = 'You are not authorized to perform this action.') {
    super(message);
  }
}
