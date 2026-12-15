import 'server-only';
import { cache } from 'react';
import { evaluateAccess } from '@core/entitlements.mjs';
import { parts, weekOfPart, weekUpcoming, type Course, type Part } from './catalog';
import { memberDirectory, type GrantInput } from './members';

function allowed(userId: string, courseId: string, grants: GrantInput[], now: Date): boolean {
  // evaluateAccess throws on malformed or conflicting grants; treat that as no access.
  try {
    return evaluateAccess({ userId, courseId, grants, now: now.toISOString() }).allowed;
  } catch (error) {
    console.error(JSON.stringify({ scope: 'access', event: 'evaluate_failed', courseId, error: String(error) }));
    return false;
  }
}

async function grantsOf(userId: string): Promise<GrantInput[]> {
  return (await memberDirectory().grantsFor(userId)).filter((grant) => grant.userId === userId);
}

/** Allowed only when the shared core finds a valid grant (an Imweb 5기 group). */
export async function hasAccess(userId: string | null, course: Course, now = new Date()): Promise<boolean> {
  if (!userId) return false;
  return allowed(userId, course.courseId, await grantsOf(userId), now);
}

/**
 * paidAt: the Imweb payment time behind an active order grant (none for manual or group-only access).
 * upcoming: the part's week has not opened yet (catalog `opensAt`), so it stays shut even for buyers.
 */
/**
 * granted: the member has this part (paid or given), whether or not its week has opened.
 * read: its 강의 자료 can be read — open, or granted in a week marked materialsEarly.
 */
export type PartStatus = { part: Part; open: boolean; read: boolean; granted: boolean; endsAt: string | null; paidAt: string | null; upcoming: boolean };

/**
 * Every part with whether it is open now and, if so, until when (latest active
 * grant). Cached per request: the frame and the page both ask.
 */
export const partStatuses = cache(async (userId: string): Promise<PartStatus[]> => {
  const now = new Date();
  const grants = await grantsOf(userId);
  // Operator-allowlist phones (members.ts allowedPhoneId) see every week before it opens.
  const operator = userId.startsWith('allow:');
  return parts.map((part) => {
    const upcoming = !operator && weekUpcoming(weekOfPart(part.id), now);
    const granted = allowed(userId, part.id, grants, now);
    const open = !upcoming && granted;
    const read = open || (granted && Boolean(weekOfPart(part.id)?.materialsEarly));
    const active = grants.filter((grant) => open && grant.courseId === part.id && grant.status === 'active' && Date.parse(grant.startsAt) <= now.getTime()
      && (grant.endsAt === null || now.getTime() < Date.parse(grant.endsAt)));
    const ends = active.map((grant) => grant.endsAt);
    const endsAt = ends.includes(null) ? null : ends.reduce<string | null>((latest, end) => (!latest || (end && end > latest) ? end : latest), null);
    // Order grants start at the Imweb paymentCompleteTime (members.ts, gen5_access_starts).
    const paid = active.filter((grant) => grant.source === 'imweb').map((grant) => grant.startsAt).sort();
    return { part, open, read, granted, endsAt, paidAt: paid[0] ?? null, upcoming };
  });
});
