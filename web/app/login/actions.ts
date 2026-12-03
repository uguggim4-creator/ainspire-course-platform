'use server';

import { redirect } from 'next/navigation';
import { memberDirectory, normalizeEmail, normalizePhone } from '@/lib/members';
import { sendLoginCodeEmail } from '@/lib/mail';
import { issueCode, verifyCode } from '@/lib/otp';
import { endSession, startSession } from '@/lib/session';
import { sendLoginCode } from '@/lib/sms';

/** via: where the code went. to: what the member typed (for 재전송), masked: shown on screen. */
export type LoginVia = 'phone' | 'email';
export type LoginState =
  | { step: 'phone'; via?: LoginVia; error?: string }
  | { step: 'code'; via: LoginVia; challengeId: string; to: string; masked: string; sentAt: number; devCode?: string; error?: string };

/** Only same-site absolute paths; blocks //host and scheme-based open redirects. */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === 'string' ? value : '';
  return next.startsWith('/') && !next.startsWith('//') && !next.includes('\\') ? next : '/my';
}

function mask(phone: string): string {
  return `${phone.slice(0, 3)}-****-${phone.slice(-4)}`;
}

/** "abcdef@gmail.com" → "ab****@gmail.com". */
function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  return `${local.slice(0, 2)}${'*'.repeat(Math.max(2, local.length - 2))}@${domain}`;
}

/** OTP key for an email, kept apart from phone keys in the same table. */
const EMAIL_KEY = 'email:';

const TEMPORARY = '잠시 연결이 원활하지 않아요. 잠시 후 다시 시도해 주세요.';

function logFailure(event: string, error: unknown) {
  console.error(JSON.stringify({ scope: 'login', event, error: String(error) }));
}

export async function requestCode(prev: LoginState, formData: FormData): Promise<LoginState> {
  try {
    return await requestCodeUnsafe(prev, formData);
  } catch (error) {
    logFailure('request_failed', error);
    return { step: 'phone', via: formData.has('email') ? 'email' : 'phone', error: TEMPORARY };
  }
}

function tooMany(issued: { reason: 'too_soon' | 'too_many'; retryAfterSec: number }): string {
  return issued.reason === 'too_soon'
    ? `${issued.retryAfterSec}초 뒤에 다시 요청해 주세요.`
    : '인증번호 요청이 너무 많습니다. 잠시 뒤에 다시 시도해 주세요.';
}

async function requestCodeUnsafe(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (formData.has('email')) return requestEmailCode(formData);
  const phone = normalizePhone(String(formData.get('phone') ?? ''));
  if (!phone) return { step: 'phone', error: '휴대폰 번호를 확인해 주세요.' };

  // Only send to Imweb members, so the form cannot be used to text arbitrary numbers.
  if (!(await memberDirectory().findByPhone(phone))) {
    return { step: 'phone', error: '이 번호로 아임웹(ainspire.co.kr)에 가입한 회원이 없습니다. 가입할 때 쓴 번호인지 확인해 주세요.' };
  }

  const issued = await issueCode(phone);
  if (!issued.ok) return { step: 'phone', error: tooMany(issued) };
  const sent = await sendLoginCode(phone, issued.code);
  if (!sent.sent) return { step: 'phone', error: '문자를 보내지 못했어요. 잠시 후 다시 시도해 주세요.' };
  return { step: 'code', via: 'phone', challengeId: issued.challengeId, to: phone, masked: mask(phone), sentAt: Date.now(), devCode: sent.devCode };
}

async function requestEmailCode(formData: FormData): Promise<LoginState> {
  const email = normalizeEmail(String(formData.get('email') ?? ''));
  if (!email) return { step: 'phone', via: 'email', error: '이메일 주소를 확인해 주세요.' };

  // Only send to Imweb members, so the form cannot be used to mail arbitrary addresses.
  if (!(await memberDirectory().findByEmail(email))) {
    return { step: 'phone', via: 'email', error: '이 이메일로 아임웹(ainspire.co.kr)에 가입한 회원이 없습니다. 가입할 때 쓴 이메일인지 확인해 주세요.' };
  }

  const issued = await issueCode(`${EMAIL_KEY}${email}`);
  if (!issued.ok) return { step: 'phone', via: 'email', error: tooMany(issued) };
  const sent = await sendLoginCodeEmail(email, issued.code);
  if (!sent.sent) return { step: 'phone', via: 'email', error: '메일을 보내지 못했어요. 잠시 후 다시 시도해 주세요.' };
  return { step: 'code', via: 'email', challengeId: issued.challengeId, to: email, masked: maskEmail(email), sentAt: Date.now(), devCode: sent.devCode };
}

export async function confirmCode(prev: LoginState, formData: FormData): Promise<LoginState> {
  if (prev.step !== 'code') return { step: 'phone' };
  const code = String(formData.get('code') ?? '').replace(/\D/g, '');
  let result: Awaited<ReturnType<typeof verifyCode>>;
  let member: Awaited<ReturnType<ReturnType<typeof memberDirectory>['findByPhone']>> = null;
  try {
    result = await verifyCode(prev.challengeId, code);
    if (result.ok) {
      const key = result.phone;
      member = key.startsWith(EMAIL_KEY)
        ? await memberDirectory().findByEmail(key.slice(EMAIL_KEY.length))
        : await memberDirectory().findByPhone(key);
    }
  } catch (error) {
    logFailure('confirm_failed', error);
    return { ...prev, error: TEMPORARY };
  }
  if (!result.ok) {
    if (result.reason === 'wrong') return { ...prev, devCode: prev.devCode, error: '인증번호가 맞지 않습니다.' };
    return { step: 'phone', via: prev.via, error: result.reason === 'locked'
      ? '인증번호를 여러 번 틀렸습니다. 새 인증번호를 받아 주세요.'
      : '인증번호가 만료되었습니다. 새 인증번호를 받아 주세요.' };
  }
  if (!member) return { step: 'phone', via: prev.via, error: '회원 정보를 찾지 못했습니다.' };
  await startSession(member);
  redirect(safeNext(formData.get('next')));
}

export async function logout(): Promise<void> {
  await endSession();
  redirect('/');
}
