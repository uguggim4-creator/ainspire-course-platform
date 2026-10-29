import { createHash } from 'node:crypto';

function groupList(value, name) {
  if (!Array.isArray(value)) throw new TypeError(`${name} must be an array`);
  for (const code of value) {
    if (typeof code !== 'string' || code.length === 0 || code.trim() !== code
        || /[\u0000-\u001f\u007f]/u.test(code)) {
      throw new TypeError(`${name} contains an invalid group code`);
    }
  }
  return [...new Set(value)].sort();
}

/**
 * Offline SET-ARITHMETIC PROPOSAL ONLY. Never calls or writes to Imweb.
 * Preserving group codes does not prove the provider will preserve paid expiry.
 *
 * snapshotHash is a local digest, NOT an Imweb ETag or conditional-write token.
 * A future adapter must validate provider semantics, re-read state and serialize
 * changes. A matching local hash alone cannot prevent a read/write race.
 */
export function planGroupUpdate({ currentGroups, managedGroupCodes, desiredManagedGroups } = {}) {
  const current = groupList(currentGroups, 'currentGroups');
  const managed = groupList(managedGroupCodes, 'managedGroupCodes');
  const desired = groupList(desiredManagedGroups, 'desiredManagedGroups');
  const managedSet = new Set(managed);
  if (desired.some((code) => !managedSet.has(code))) {
    throw new TypeError('Desired groups must be within the explicitly managed scope');
  }
  const next = [...new Set([...current.filter((code) => !managedSet.has(code)), ...desired])].sort();
  const currentSet = new Set(current);
  const nextSet = new Set(next);
  const add = next.filter((code) => !currentSet.has(code));
  const remove = current.filter((code) => !nextSet.has(code));
  return Object.freeze({
    mode: 'dry-run',
    writesPerformed: false,
    safeToApply: false,
    reason: 'provider_group_and_expiry_semantics_not_validated',
    snapshotHash: createHash('sha256').update(JSON.stringify(current)).digest('hex'),
    currentGroups: Object.freeze(current),
    managedGroupCodes: Object.freeze(managed),
    desiredManagedGroups: Object.freeze(desired),
    nextGroups: Object.freeze(next),
    add: Object.freeze(add),
    remove: Object.freeze(remove),
    changed: add.length > 0 || remove.length > 0,
  });
}
