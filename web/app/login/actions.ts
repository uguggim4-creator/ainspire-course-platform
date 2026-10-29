'use server';

import { redirect } from 'next/navigation';
import { isMockMode, memberDirectory, normalizeIdentifier } from '@/lib/members';
import { endSession, startSession } from '@/lib/session';

export type LoginState = { error?: string };

/** Only same-site absolute paths; blocks //host and scheme-based open redirects. */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === 'string' ? value : '';
  return next.startsWith('/') && !next.startsWith('//') && !next.includes('\\') ? next : '/my';
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!isMockMode()) {
    return { error: '로그인 연동이 아직 준비되지 않았습니다.' };
  }
  const identifier = String(formData.get('identifier') ?? '');
  if (!normalizeIdentifier(identifier)) {
    return { error: '휴대폰 번호 또는 이메일 형식을 확인해 주세요.' };
  }
  const member = await memberDirectory().findByIdentifier(identifier);
  if (!member) {
    return { error: '일치하는 회원을 찾지 못했습니다.' };
  }
  await startSession(member);
  redirect(safeNext(formData.get('next')));
}

export async function logout(): Promise<void> {
  await endSession();
  redirect('/');
}
