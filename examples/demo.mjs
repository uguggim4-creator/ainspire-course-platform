import { readFile } from 'node:fs/promises';
import { applyGrantSnapshot, createGrantLedger, evaluateAccess, getLedgerGrants } from '../src/entitlements.mjs';
import { planGroupUpdate } from '../src/group-plan.mjs';

const fixture = JSON.parse(await readFile(new URL('./scenario.json', import.meta.url), 'utf8'));
const check = (grants) => evaluateAccess({
  userId: fixture.userId, courseId: fixture.courseId, now: fixture.now, grants,
});
let ledger = createGrantLedger();
for (const [index, grant] of fixture.grants.entries()) {
  ledger = applyGrantSnapshot(ledger, {
    eventId: `demo:purchase:${index}`, revision: 1, grant,
  }).ledger;
}
const beforeRefund = check(getLedgerGrants(ledger));
ledger = applyGrantSnapshot(ledger, {
  eventId: 'demo:refund:imweb', revision: 2, grant: { ...fixture.grants[0], status: 'revoked' },
}).ledger;
const afterOneRefund = check(getLedgerGrants(ledger));
const late = applyGrantSnapshot(ledger, {
  eventId: 'demo:late-old-payment', revision: 1, grant: fixture.grants[0],
});
const afterLateEvent = check(getLedgerGrants(late.ledger));
const denied = check(fixture.grants.map((grant) => ({ ...grant, status: 'pending' })));

console.log(JSON.stringify({
  mode: 'offline-mock',
  externalRequests: 0,
  writesPerformed: false,
  notice: '합성 데이터 데모입니다. 실제 결제·계정 인증·아임웹 연동은 구현 및 검증 전입니다.',
  scenarios: [
    { name: '양쪽에서 구매한 회원', allowed: beforeRefund.allowed, validGrantCount: beforeRefund.activeGrantKeys.length },
    { name: '아임웹 구매만 환불했지만 새 사이트 구매가 유효한 회원', allowed: afterOneRefund.allowed, validGrantCount: afterOneRefund.activeGrantKeys.length },
    { name: '입금 대기만 있는 회원', allowed: denied.allowed, validGrantCount: denied.activeGrantKeys.length },
  ],
  staleEvent: { processing: late.reason, allowed: afterLateEvent.allowed },
  groupProposal: planGroupUpdate(fixture.groupPlanInput),
}, null, 2));
