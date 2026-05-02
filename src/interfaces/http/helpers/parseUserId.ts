import type { NextRequest } from 'next/server';

/**
 * parseUserId — extracts a user id from the X-User-Id header.
 *
 * In a real app this would be a verified JWT claim. For this scaffold,
 * we use a simple header to keep auth logic out of the habit domain.
 */
export function parseUserId(request: NextRequest): string | null {
  return request.headers.get('x-user-id');
}
