import 'server-only';
import { parts } from './catalog';
import { recentOrders, type PaidOrder } from './imweb';
import { sendMail } from './mail';
import { rest } from './supabase';

/**
 * 5기 결제자 안내 메일 (사용자 지시 2026-12-15). 10분마다 예약 실행이 부른다(app/api/jobs/welcome-mail).
 *
 * - 5기 그룹 이용권 상품이 결제 완료된 주문에 한 번만 보낸다. 기록은 gen5_welcome_mails(주문 번호만).
 * - WELCOME_MAIL_START_AT(ISO 시각)보다 먼저 결제된 주문은 건너뛴다. 비어 있으면 아무것도 보내지 않는다.
 * - WELCOME_MAIL_DRY_RUN=1 이면 보낼 대상 수만 세고 보내지 않는다.
 * - 입금 대기·결제 취소·환불(진행 중 포함)·메일 주소 없는 주문은 보내지 않는다.
 * - 메일 주소, 이름, 번호는 로그에 남기지 않는다.
 */

const GROUPS = new Set(parts.flatMap((part) => part.imwebGroups));

export const WELCOME_SUBJECT = 'AInspire입니다. 5기 강의실과 수강생 오픈카톡방 안내드립니다.';

export const WELCOME_TEXT = `안녕하세요.
AInspire 입니다.

5기 결제가 확인되어 강의실이 연결되었습니다.

[5기 강의실]
https://class5.ainspire.co.kr
아임웹에 등록한 휴대폰 번호로 로그인하시면 강의 영상과 강의 자료를 보실 수 있습니다.
정규 강의는 12월 18일(금)부터 매주 금요일에 한 주차씩 올라갑니다.

[5기] AInspire 수강생 채팅방
https://open.kakao.com/o/gMFTIz1i
참여코드 : 009730

AI 라이프를 응원하겠습니다 :)

확인 부탁드립니다.
감사합니다.`;

const link = (href: string) => `<a href="${href}" style="color:#6020ff">${href}</a>`;

export const WELCOME_HTML = `<div style="font-family:sans-serif;color:#1a1530;line-height:1.7;font-size:15px">`
  + WELCOME_TEXT
    .replace('https://class5.ainspire.co.kr', link('https://class5.ainspire.co.kr'))
    .replace('https://open.kakao.com/o/gMFTIz1i', link('https://open.kakao.com/o/gMFTIz1i'))
    .split('\n').join('<br>')
  + `</div>`;

/** When this order's 5기 payment completed, or null if it should get no mail. */
export function paidAt(order: PaidOrder): string | null {
  const is5 = order.sections?.some((section) => section.sectionItems?.some((item) => GROUPS.has(item.productInfo?.groupPassCode ?? '')));
  if (!is5) return null;
  if ((order.totalRefundedPrice ?? 0) > 0 || (order.totalRefundPendingPrice ?? 0) > 0 || order.isCancelReq === 'Y') return null;
  const done = order.payments?.find((payment) => payment.paymentStatus === 'PAYMENT_COMPLETE' && payment.isCancel !== 'Y' && payment.paymentCompleteTime);
  return done?.paymentCompleteTime ?? null;
}

export type WelcomeRun = { started: boolean; dryRun: boolean; checked: number; due: number; sent: number; failed: number };

export async function sendWelcomeMails(now = new Date()): Promise<WelcomeRun> {
  const start = process.env.WELCOME_MAIL_START_AT?.trim();
  const dryRun = process.env.WELCOME_MAIL_DRY_RUN?.trim() === '1';
  const run: WelcomeRun = { started: Boolean(start), dryRun, checked: 0, due: 0, sent: 0, failed: 0 };
  if (!start || Number.isNaN(Date.parse(start))) return { ...run, started: false };

  // Look back a day past the start so a late payment on an older order is still found.
  const since = new Date(Math.max(Date.parse(start), now.getTime() - 14 * 86400_000) - 86400_000).toISOString();
  const orders = await recentOrders(since);
  run.checked = orders.length;

  for (const order of orders) {
    const paid = paidAt(order);
    const email = order.ordererEmail?.trim();
    if (!paid || !email || Date.parse(paid) < Date.parse(start)) continue;

    if (dryRun) {
      const done = await rest<{ order_no: number }[]>(`gen5_welcome_mails?order_no=eq.${order.orderNo}&select=order_no`);
      if (!done.length) run.due += 1;
      continue;
    }

    // Claim the order first; a second run (or a repeated delivery) gets nothing back and skips it.
    const claimed = await rest<{ order_no: number }[]>('gen5_welcome_mails?on_conflict=order_no', {
      method: 'POST',
      prefer: 'resolution=ignore-duplicates,return=representation',
      body: { order_no: order.orderNo, paid_at: paid },
    });
    if (!claimed?.length) continue;
    run.due += 1;

    if (await sendMail(email, WELCOME_SUBJECT, WELCOME_TEXT, WELCOME_HTML)) {
      await rest(`gen5_welcome_mails?order_no=eq.${order.orderNo}`, { method: 'PATCH', body: { status: 'sent', sent_at: new Date().toISOString() } });
      run.sent += 1;
    } else {
      // Not sent: free the claim so the next run tries again.
      await rest(`gen5_welcome_mails?order_no=eq.${order.orderNo}&status=eq.sending`, { method: 'DELETE' });
      run.failed += 1;
    }
  }
  return run;
}
