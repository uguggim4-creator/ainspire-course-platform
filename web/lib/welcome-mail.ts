import 'server-only';
import { parts } from './catalog';
import { allMembers } from './imweb';
import { sendMail } from './mail';
import { rest } from './supabase';

/**
 * 5기 수강생 안내 메일 (사용자 지시 2026-12-15). 10분마다 예약 실행이 부른다(app/api/jobs/welcome-mail).
 *
 * - 아임웹 5기 수강생 그룹에 들어 있는 회원에게 한 사람당 한 번 보낸다. 결제하면 이용권이 그룹에 넣어 주고,
 *   운영자가 손으로 넣은 회원도 같이 받는다. 기록은 gen5_welcome_mails(회원 코드만).
 * - WELCOME_MAIL_DRY_RUN=1 이면 보낼 대상 수만 세고 보내지 않는다.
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

export type WelcomeRun = { dryRun: boolean; members: number; due: number; sent: number; failed: number };

export async function sendWelcomeMails(): Promise<WelcomeRun> {
  const dryRun = process.env.WELCOME_MAIL_DRY_RUN?.trim() === '1';
  const members = (await allMembers()).filter((member) => member.email?.trim() && member.group?.some((code) => GROUPS.has(code)));
  const run: WelcomeRun = { dryRun, members: members.length, due: 0, sent: 0, failed: 0 };
  if (!members.length) return run;

  const done = new Set((await rest<{ member_code: string }[]>('gen5_welcome_mails?select=member_code')).map((row) => row.member_code));
  for (const member of members) {
    if (done.has(member.memberCode)) continue;
    run.due += 1;
    if (dryRun) continue;

    // Claim first; a second run that overlaps gets nothing back and skips this member.
    const claimed = await rest<{ member_code: string }[]>('gen5_welcome_mails?on_conflict=member_code', {
      method: 'POST',
      prefer: 'resolution=ignore-duplicates,return=representation',
      body: { member_code: member.memberCode },
    });
    if (!claimed?.length) continue;

    if (await sendMail(member.email!.trim(), WELCOME_SUBJECT, WELCOME_TEXT, WELCOME_HTML)) {
      await rest(`gen5_welcome_mails?member_code=eq.${encodeURIComponent(member.memberCode)}`, { method: 'PATCH', body: { status: 'sent', sent_at: new Date().toISOString() } });
      run.sent += 1;
    } else {
      // Not sent: free the claim so the next run tries again.
      await rest(`gen5_welcome_mails?member_code=eq.${encodeURIComponent(member.memberCode)}&status=eq.sending`, { method: 'DELETE' });
      run.failed += 1;
    }
  }
  return run;
}
