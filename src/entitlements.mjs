/**
 * Pure, offline entitlement examples. No HTTP, database, or payment integration.
 *
 * Every grant must come from a trusted server-side normalization layer. The
 * verification booleans below are internal facts after provider/admin validation;
 * accepting them from a browser request is NOT authentication.
 *
 * A refund must already be mapped to its affected course/item grants as revoked.
 * This module deliberately does not infer access from a refunded money amount.
 */

const SOURCES = new Set(['imweb', 'new_site', 'manual']);
const STATUSES = new Set(['active', 'pending', 'revoked']);

function identifier(value, name) {
  if (typeof value !== 'string' || value.length === 0 || value.trim() !== value
      || /[\u0000-\u001f\u007f]/u.test(value)) {
    throw new TypeError(`${name} must be a non-empty, unpadded identifier`);
  }
  return value;
}

function boolean(value, name) {
  if (typeof value !== 'boolean') throw new TypeError(`${name} must be boolean`);
  return value;
}

/** Explicit ISO timestamps only; invalid calendar dates are not normalized. */
function timestamp(value, name) {
  if (typeof value !== 'string') throw new TypeError(`${name} must be an ISO timestamp`);
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|[+-]\d{2}:\d{2})$/u.exec(value);
  if (!match) throw new TypeError(`${name} must include seconds and an explicit timezone`);
  const [, yearText, monthText, dayText, hourText, minuteText, secondText, , zone] = match;
  const [year, month, day, hour, minute, second] =
    [yearText, monthText, dayText, hourText, minuteText, secondText].map(Number);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const offsetHours = zone === 'Z' ? 0 : Number(zone.slice(1, 3));
  const offsetMinutes = zone === 'Z' ? 0 : Number(zone.slice(4, 6));
  if (month < 1 || month > 12 || day < 1 || day > monthDays[month - 1]
      || hour > 23 || minute > 59 || second > 59
      || offsetHours > 14 || offsetMinutes > 59
      || (offsetHours === 14 && offsetMinutes !== 0)) {
    throw new TypeError(`${name} contains an invalid date or timezone offset`);
  }
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds)) throw new TypeError(`${name} is invalid`);
  return { milliseconds, iso: new Date(milliseconds).toISOString() };
}

function normalizeGrant(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('grant must be an object');
  }
  if (!SOURCES.has(input.source)) throw new TypeError('Unknown grant source');
  if (!STATUSES.has(input.status)) throw new TypeError('Unknown grant status');
  const start = timestamp(input.startsAt, 'startsAt');
  const end = input.endsAt === null ? null : timestamp(input.endsAt, 'endsAt');
  if (end && end.milliseconds <= start.milliseconds) {
    throw new TypeError('endsAt must be later than startsAt, or null for lifetime access');
  }
  const normalized = {
    source: input.source,
    userId: identifier(input.userId, 'userId'),
    courseId: identifier(input.courseId, 'courseId'),
    status: input.status,
    startsAt: start.iso,
    endsAt: end?.iso ?? null,
  };
  if (input.source === 'manual') {
    normalized.manualGrantId = identifier(input.manualGrantId, 'manualGrantId');
    normalized.authorizedBy = identifier(input.authorizedBy, 'authorizedBy');
    normalized.authorizationVerified = boolean(input.authorizationVerified, 'authorizationVerified');
  } else {
    normalized.orderId = identifier(input.orderId, 'orderId');
    normalized.lineItemId = identifier(input.lineItemId, 'lineItemId');
    normalized.paymentVerified = boolean(input.paymentVerified, 'paymentVerified');
  }
  return Object.freeze(normalized);
}

function keyFor(normalized) {
  // JSON tuples cannot collide when identifiers contain ':' or other delimiters.
  return JSON.stringify([
    normalized.source,
    normalized.source === 'manual' ? normalized.manualGrantId : normalized.orderId,
    normalized.source === 'manual' ? null : normalized.lineItemId,
    normalized.courseId,
  ]);
}

/** Same source/order/item/course is one grant; member reassignment is explicit. */
export function entitlementKey(grant) {
  return keyFor(normalizeGrant(grant));
}

/**
 * Allow when at least one matching, verified grant is active at `now`.
 * Time interval is startsAt <= now < endsAt, with null representing no expiry.
 * Malformed input throws; callers must treat validation failure as no grant.
 */
export function evaluateAccess({ userId, courseId, grants, now } = {}) {
  identifier(userId, 'userId');
  identifier(courseId, 'courseId');
  if (!Array.isArray(grants)) throw new TypeError('grants must be an array');
  const checkedAt = timestamp(now, 'now');
  const normalized = grants.map(normalizeGrant);
  const unique = new Map();
  for (const grant of normalized) {
    const key = keyFor(grant);
    const existing = unique.get(key);
    if (existing && JSON.stringify(existing) !== JSON.stringify(grant)) {
      throw new TypeError('Conflicting snapshots for the same entitlement; reconcile first');
    }
    unique.set(key, grant);
  }
  const activeGrantKeys = [];
  for (const [key, grant] of unique) {
    const verified = grant.source === 'manual'
      ? grant.authorizationVerified : grant.paymentVerified;
    if (grant.userId === userId && grant.courseId === courseId
        && grant.status === 'active' && verified
        && Date.parse(grant.startsAt) <= checkedAt.milliseconds
        && (grant.endsAt === null || checkedAt.milliseconds < Date.parse(grant.endsAt))) {
      activeGrantKeys.push(key);
    }
  }
  activeGrantKeys.sort();
  return Object.freeze({
    allowed: activeGrantKeys.length > 0,
    reason: activeGrantKeys.length > 0 ? 'active_grant' : 'no_active_grant',
    activeGrantKeys: Object.freeze(activeGrantKeys),
    checkedAt: checkedAt.iso,
  });
}

/** In-memory demonstration only. Production requires durable transactional state. */
export function createGrantLedger() {
  return { records: new Map(), events: new Map() };
}

function validateLedger(ledger) {
  if (!ledger || !(ledger.records instanceof Map) || !(ledger.events instanceof Map)) {
    throw new TypeError('Use createGrantLedger() to initialize a ledger');
  }
}

/**
 * Apply an authoritative snapshot without mutating the previous ledger.
 *
 * `revision` is a strictly ordered INTERNAL version assigned by the server-side
 * synchronization layer after authoritative source reads. It is not an assumed
 * Imweb/PG API field and must not simply be arrival order of external events.
 * Provider adapters must serialize/re-read overlapping updates before assigning it.
 *
 * Event IDs are unique in this normalized internal event stream (include source
 * and a per-grant discriminator when one provider event affects several grants).
 * Reused IDs with a changed normalized payload are rejected.
 */
export function applyGrantSnapshot(ledger, { eventId, revision, grant } = {}) {
  validateLedger(ledger);
  identifier(eventId, 'eventId');
  if (!Number.isSafeInteger(revision) || revision < 0) {
    throw new TypeError('revision must be a non-negative safe integer');
  }
  const normalized = normalizeGrant(grant);
  const key = keyFor(normalized);
  const fingerprint = JSON.stringify({ key, revision, grant: normalized });
  const seen = ledger.events.get(eventId);
  if (seen !== undefined) {
    if (seen !== fingerprint) throw new Error('Event ID reused with different content');
    return { ledger, applied: false, reason: 'duplicate_event' };
  }

  const existing = ledger.records.get(key);
  if (existing && existing.grant.userId !== normalized.userId) {
    throw new Error('Entitlement owner changed; use a separately verified account-link procedure');
  }
  if (existing && revision === existing.revision
      && JSON.stringify(existing.grant) !== JSON.stringify(normalized)) {
    throw new Error('Conflicting snapshots with the same internal revision');
  }

  const next = { records: new Map(ledger.records), events: new Map(ledger.events) };
  next.events.set(eventId, fingerprint);
  if (existing && revision < existing.revision) {
    return { ledger: next, applied: false, reason: 'stale_snapshot' };
  }
  if (existing && revision === existing.revision) {
    return { ledger: next, applied: false, reason: 'same_snapshot' };
  }
  next.records.set(key, Object.freeze({ revision, grant: normalized }));
  return { ledger: next, applied: true, reason: 'applied' };
}

export function getLedgerGrants(ledger) {
  validateLedger(ledger);
  return [...ledger.records.values()].map((record) => record.grant);
}
