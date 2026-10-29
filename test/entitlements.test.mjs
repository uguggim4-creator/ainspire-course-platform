import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyGrantSnapshot, createGrantLedger, entitlementKey, evaluateAccess, getLedgerGrants,
} from '../src/entitlements.mjs';

const NOW = '2026-10-28T04:00:00Z';
const grant = (overrides = {}) => ({
  source: 'imweb', userId: 'member-1', courseId: 'course-a',
  orderId: 'order-1', lineItemId: 'line-1', paymentVerified: true,
  status: 'active', startsAt: '2026-10-01T00:00:00+09:00',
  endsAt: '2026-12-01T00:00:00+09:00', ...overrides,
});
const check = (grants, overrides = {}) => evaluateAccess({
  userId: 'member-1', courseId: 'course-a', grants, now: NOW, ...overrides,
});

test('verified current payment grants access only to its owner and course', () => {
  assert.equal(check([grant()]).allowed, true);
  assert.equal(check([grant()], { userId: 'member-2' }).allowed, false);
  assert.equal(check([grant()], { courseId: 'course-b' }).allowed, false);
});

test('no purchase, pending payment, unverified payment and revoked grant deny access', () => {
  for (const grants of [[], [grant({ status: 'pending' })],
    [grant({ paymentVerified: false })], [grant({ status: 'revoked' })]]) {
    assert.equal(check(grants).allowed, false);
  }
});

test('refunding one of two valid purchases retains the other purchase right', () => {
  const a = grant({ status: 'revoked' });
  const b = grant({ source: 'new_site', orderId: 'order-2' });
  const result = check([a, b]);
  assert.equal(result.allowed, true);
  assert.deepEqual(result.activeGrantKeys, [entitlementKey(b)]);
});

test('partial refund revokes only the mapped course; money is not used as a shortcut', () => {
  const grants = [grant({ status: 'revoked' }), grant({ courseId: 'course-b', lineItemId: 'line-2' })];
  assert.equal(check(grants).allowed, false);
  assert.equal(check(grants, { courseId: 'course-b' }).allowed, true);
});

test('start is inclusive, expiry is exclusive and future grants do not open early', () => {
  assert.equal(check([grant({ startsAt: NOW })]).allowed, true);
  assert.equal(check([grant({ endsAt: NOW })]).allowed, false);
  assert.equal(check([grant({ startsAt: '2026-10-29T00:00:00Z' })]).allowed, false);
});

test('explicit Korea timezone and UTC instants compare consistently', () => {
  assert.equal(check([grant({ endsAt: '2026-10-28T13:00:00+09:00' })]).allowed, false);
  assert.equal(check([grant({ endsAt: '2026-10-28T13:00:00.001+09:00' })]).allowed, true);
});

test('null expiry preserves lifetime access', () => {
  assert.equal(check([grant({ endsAt: null })], { now: '2099-01-01T00:00:00Z' }).allowed, true);
});

test('verified manual extension works without inventing a paid order', () => {
  const manual = {
    source: 'manual', userId: 'member-1', courseId: 'course-a', manualGrantId: 'extension-1',
    authorizedBy: 'operator-1', authorizationVerified: true, status: 'active',
    startsAt: '2026-10-27T00:00:00Z', endsAt: '2026-11-01T00:00:00Z',
  };
  assert.equal(check([grant({ endsAt: '2026-10-20T00:00:00Z' }), manual]).allowed, true);
  assert.equal(check([{ ...manual, authorizationVerified: false }]).allowed, false);
});

test('malformed/ambiguous timestamps and unknown statuses are rejected', () => {
  const invalid = [
    { startsAt: '2026-10-01T00:00:00' },
    { startsAt: '2026-02-30T00:00:00Z' },
    { startsAt: '2026-10-01T24:00:00Z' },
    { startsAt: '2026-10-01T00:00:00+14:30' },
    { endsAt: '' }, { endsAt: undefined }, { status: 'paid' }, { source: 'other' },
    { paymentVerified: 'true' }, { userId: '' },
  ];
  for (const overrides of invalid) assert.throws(() => check([grant(overrides)]), TypeError);
  assert.throws(() => check([grant()], { now: '2026-10-28' }), TypeError);
});

test('an invalid grant does not silently authorize a request alongside a valid grant', () => {
  assert.throws(() => check([grant(), grant({ orderId: 'bad', status: 'unknown' })]), TypeError);
});

test('end before or equal to start is rejected', () => {
  assert.throws(() => check([grant({ startsAt: NOW, endsAt: NOW })]), TypeError);
  assert.throws(() => check([grant({ startsAt: '2027-01-01T00:00:00Z' })]), TypeError);
});

test('tuple keys resist delimiter collisions and distinguish purchase channels and courses', () => {
  assert.notEqual(entitlementKey(grant({ orderId: 'a:b', lineItemId: 'c' })),
    entitlementKey(grant({ orderId: 'a', lineItemId: 'b:c' })));
  assert.notEqual(entitlementKey(grant()), entitlementKey(grant({ source: 'new_site' })));
  assert.notEqual(entitlementKey(grant()), entitlementKey(grant({ courseId: 'course-b' })));
});

test('identical grants are deduplicated, conflicting unreconciled snapshots are rejected', () => {
  assert.equal(check([grant(), grant()]).activeGrantKeys.length, 1);
  assert.throws(() => check([grant(), grant({ status: 'revoked' })]), /Conflicting snapshots/);
});

test('replayed event is idempotent and does not duplicate an entitlement', () => {
  const original = createGrantLedger();
  const event = { eventId: 'imweb:event-1', revision: 1, grant: grant() };
  const first = applyGrantSnapshot(original, event);
  const replay = applyGrantSnapshot(first.ledger, event);
  assert.equal(first.applied, true);
  assert.equal(replay.reason, 'duplicate_event');
  assert.equal(getLedgerGrants(replay.ledger).length, 1);
  assert.equal(original.records.size, 0);
  assert.equal(original.events.size, 0);
});

test('older active snapshot cannot resurrect a refunded purchase', () => {
  let ledger = createGrantLedger();
  ledger = applyGrantSnapshot(ledger, { eventId: 'e1', revision: 1, grant: grant() }).ledger;
  ledger = applyGrantSnapshot(ledger, { eventId: 'e2', revision: 2, grant: grant({ status: 'revoked' }) }).ledger;
  const result = applyGrantSnapshot(ledger, { eventId: 'late-e1', revision: 1, grant: grant() });
  assert.equal(result.reason, 'stale_snapshot');
  assert.equal(check(getLedgerGrants(result.ledger)).allowed, false);
  const replay = applyGrantSnapshot(result.ledger, { eventId: 'e1', revision: 1, grant: grant() });
  assert.equal(check(getLedgerGrants(replay.ledger)).allowed, false);
});

test('event identifier reuse with altered content is rejected without mutation', () => {
  const state = applyGrantSnapshot(createGrantLedger(), { eventId: 'e1', revision: 1, grant: grant() }).ledger;
  assert.throws(() => applyGrantSnapshot(state, {
    eventId: 'e1', revision: 2, grant: grant({ status: 'revoked' }),
  }), /Event ID reused/);
  assert.equal(check(getLedgerGrants(state)).allowed, true);
  assert.equal(state.events.size, 1);
});

test('same internal revision with different facts requires reconciliation', () => {
  const state = applyGrantSnapshot(createGrantLedger(), { eventId: 'e1', revision: 1, grant: grant() }).ledger;
  assert.throws(() => applyGrantSnapshot(state, {
    eventId: 'e2', revision: 1, grant: grant({ status: 'revoked' }),
  }), /same internal revision/);
  const result = applyGrantSnapshot(state, { eventId: 'same-facts', revision: 1, grant: grant() });
  assert.equal(result.reason, 'same_snapshot');
});

test('a purchase cannot silently change owner through a snapshot', () => {
  const state = applyGrantSnapshot(createGrantLedger(), { eventId: 'e1', revision: 1, grant: grant() }).ledger;
  assert.throws(() => applyGrantSnapshot(state, {
    eventId: 'e2', revision: 2, grant: grant({ userId: 'member-2' }),
  }), /owner changed/);
});

test('invalid snapshot is fully validated before adding it to state', () => {
  const state = createGrantLedger();
  assert.throws(() => applyGrantSnapshot(state, {
    eventId: 'bad', revision: 1, grant: grant({ endsAt: 'not a date' }),
  }), TypeError);
  assert.throws(() => applyGrantSnapshot(state, {
    eventId: 'bad', revision: Number.MAX_SAFE_INTEGER + 1, grant: grant(),
  }), TypeError);
  assert.equal(state.records.size, 0);
  assert.equal(state.events.size, 0);
});
