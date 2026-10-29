import 'server-only';
import { evaluateAccess } from '@core/entitlements.mjs';
import type { Course } from './catalog';
import { memberDirectory } from './members';

/** Allowed only when the shared core finds a valid grant (an Imweb 5기 purchase). */
export async function hasAccess(userId: string | null, course: Course, now = new Date()): Promise<boolean> {
  if (!userId) return false;
  const grants = (await memberDirectory().grantsFor(userId)).filter((grant) => grant.userId === userId);
  // evaluateAccess throws on malformed or conflicting grants; treat that as no access.
  try {
    return evaluateAccess({ userId, courseId: course.courseId, grants, now: now.toISOString() }).allowed;
  } catch (error) {
    console.error(JSON.stringify({ scope: 'access', event: 'evaluate_failed', courseId: course.courseId, error: String(error) }));
    return false;
  }
}
