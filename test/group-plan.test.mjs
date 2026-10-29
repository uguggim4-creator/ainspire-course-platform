import test from 'node:test';
import assert from 'node:assert/strict';
import { planGroupUpdate } from '../src/group-plan.mjs';

test('adding a managed group preserves every unmanaged group', () => {
  const plan = planGroupUpdate({
    currentGroups: ['legacy-paid-a', 'ordinary-member'],
    managedGroupCodes: ['external-course-a'], desiredManagedGroups: ['external-course-a'],
  });
  assert.deepEqual(plan.nextGroups, ['external-course-a', 'legacy-paid-a', 'ordinary-member']);
  assert.deepEqual(plan.add, ['external-course-a']);
  assert.deepEqual(plan.remove, []);
});

test('revocation removes only groups in the explicitly managed scope', () => {
  const plan = planGroupUpdate({
    currentGroups: ['legacy-paid-a', 'external-course-a', 'external-course-b'],
    managedGroupCodes: ['external-course-a', 'external-course-b'],
    desiredManagedGroups: ['external-course-b'],
  });
  assert.deepEqual(plan.nextGroups, ['external-course-b', 'legacy-paid-a']);
  assert.deepEqual(plan.remove, ['external-course-a']);
});

test('empty desired grants never clear unrelated groups', () => {
  const plan = planGroupUpdate({
    currentGroups: ['legacy-paid-a', 'external-course-a'],
    managedGroupCodes: ['external-course-a'], desiredManagedGroups: [],
  });
  assert.deepEqual(plan.nextGroups, ['legacy-paid-a']);
});

test('empty managed scope makes no changes', () => {
  const plan = planGroupUpdate({ currentGroups: ['legacy-paid-a'], managedGroupCodes: [], desiredManagedGroups: [] });
  assert.equal(plan.changed, false);
  assert.deepEqual(plan.nextGroups, ['legacy-paid-a']);
});

test('desired group outside managed scope is rejected', () => {
  assert.throws(() => planGroupUpdate({
    currentGroups: [], managedGroupCodes: ['course-a'], desiredManagedGroups: ['administrator'],
  }), /managed scope/);
});

test('ordering and duplicate entries do not produce unstable plans', () => {
  const a = planGroupUpdate({
    currentGroups: ['b', 'a', 'a'], managedGroupCodes: ['c', 'c'], desiredManagedGroups: ['c', 'c'],
  });
  const b = planGroupUpdate({ currentGroups: ['a', 'b'], managedGroupCodes: ['c'], desiredManagedGroups: ['c'] });
  assert.deepEqual(a, b);
  assert.deepEqual(a.nextGroups, ['a', 'b', 'c']);
});

test('changed current state changes local digest, without claiming provider concurrency control', () => {
  const inputs = { managedGroupCodes: ['c'], desiredManagedGroups: ['c'] };
  const a = planGroupUpdate({ ...inputs, currentGroups: ['a'] });
  const b = planGroupUpdate({ ...inputs, currentGroups: ['a', 'b'] });
  assert.notEqual(a.snapshotHash, b.snapshotHash);
  assert.equal(a.snapshotHash.length, 64);
});

test('every plan remains non-executable even when there are no changes', () => {
  for (const desiredManagedGroups of [[], ['a']]) {
    const plan = planGroupUpdate({ currentGroups: [], managedGroupCodes: ['a'], desiredManagedGroups });
    assert.equal(plan.mode, 'dry-run');
    assert.equal(plan.writesPerformed, false);
    assert.equal(plan.safeToApply, false);
  }
});

test('malformed group lists fail before proposing an update', () => {
  for (const currentGroups of [null, 'a', [''], [' a'], ['x\n'], [42]]) {
    assert.throws(() => planGroupUpdate({ currentGroups, managedGroupCodes: [], desiredManagedGroups: [] }), TypeError);
  }
});

test('planner never mutates caller arrays', () => {
  const inputs = { currentGroups: ['b', 'a'], managedGroupCodes: ['c'], desiredManagedGroups: ['c'] };
  const before = structuredClone(inputs);
  planGroupUpdate(inputs);
  assert.deepEqual(inputs, before);
});
