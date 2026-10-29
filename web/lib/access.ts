import 'server-only';
import { evaluateAccess } from '@core/entitlements.mjs';
import { courses, type Course } from './catalog';
import { memberDirectory, type GrantInput } from './members';

export type CourseAccess = {
  course: Course;
  allowed: boolean;
  /** 현재 유효한 근거 중 가장 늦은 종료 시각. null = 무기한. */
  endsAt: string | null;
  sources: GrantInput['source'][];
};

function activeGrants(grants: GrantInput[], courseId: string, now: Date): GrantInput[] {
  return grants.filter((grant) => grant.courseId === courseId
    && grant.status === 'active'
    && (grant.source === 'manual' ? grant.authorizationVerified : grant.paymentVerified)
    && Date.parse(grant.startsAt) <= now.getTime()
    && (grant.endsAt === null || now.getTime() < Date.parse(grant.endsAt)));
}

/** Free courses are open to everyone; paid ones go through the shared core. */
export async function courseAccess(userId: string | null, course: Course, now = new Date()): Promise<CourseAccess> {
  if (course.free) return { course, allowed: true, endsAt: null, sources: [] };
  if (!userId) return { course, allowed: false, endsAt: null, sources: [] };

  const grants = (await memberDirectory().grantsFor(userId)).filter((grant) => grant.userId === userId);
  // evaluateAccess is the source of truth for allow/deny; it throws on malformed
  // or conflicting grants, which we treat as "no access" rather than guessing.
  let allowed = false;
  try {
    allowed = evaluateAccess({ userId, courseId: course.courseId, grants, now: now.toISOString() }).allowed;
  } catch (error) {
    console.error(JSON.stringify({ scope: 'access', event: 'evaluate_failed', courseId: course.courseId, error: String(error) }));
    return { course, allowed: false, endsAt: null, sources: [] };
  }
  if (!allowed) return { course, allowed, endsAt: null, sources: [] };

  const active = activeGrants(grants, course.courseId, now);
  const endsAt = active.some((grant) => grant.endsAt === null)
    ? null
    : active.map((grant) => grant.endsAt as string).sort((a, b) => Date.parse(b) - Date.parse(a))[0] ?? null;
  return { course, allowed, endsAt, sources: [...new Set(active.map((grant) => grant.source))] };
}

export async function myCourses(userId: string, now = new Date()): Promise<CourseAccess[]> {
  const results = await Promise.all(courses.filter((course) => !course.free).map((course) => courseAccess(userId, course, now)));
  return results.filter((result) => result.allowed);
}

export function formatDate(iso: string | null): string {
  if (iso === null) return '무기한';
  return new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long', timeZone: 'Asia/Seoul' }).format(new Date(iso));
}

export const SOURCE_LABEL: Record<GrantInput['source'], string> = {
  imweb: '아임웹 구매',
  new_site: '새 사이트 구매',
  manual: '운영자 제공',
};
