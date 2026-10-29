'use client';

import { useState, useTransition } from 'react';
import { confirmCode, requestCode, type LoginState } from './actions';

export function LoginForm({ next }: { next: string }) {
  const [state, setState] = useState<LoginState>({ step: 'phone' });
  const [pending, startTransition] = useTransition();
  const run = (action: (prev: LoginState, data: FormData) => Promise<LoginState>) => (data: FormData) =>
    startTransition(async () => setState(await action(state, data)));

  if (state.step === 'code') {
    return (
      <form action={run(confirmCode)}>
        <input type="hidden" name="next" value={next} />
        <p>{state.maskedPhone}로 보낸 6자리 인증번호를 입력해 주세요.</p>
        {state.devCode && <p className="demo-box">개발용 인증번호: <strong>{state.devCode}</strong></p>}
        <div className="field">
          <label htmlFor="code">인증번호</label>
          <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" required autoFocus />
        </div>
        {state.error && <p className="error" role="alert">{state.error}</p>}
        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={pending}>
          {pending ? '확인 중…' : '로그인'}
        </button>
        <button type="button" className="btn" style={{ width: '100%', marginTop: 8 }} onClick={() => setState({ step: 'phone' })}>
          번호 다시 입력
        </button>
      </form>
    );
  }

  return (
    <form action={run(requestCode)}>
      <div className="field">
        <label htmlFor="phone">휴대폰 번호</label>
        <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="010-0000-0000" required />
      </div>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={pending}>
        {pending ? '보내는 중…' : '인증번호 받기'}
      </button>
    </form>
  );
}
