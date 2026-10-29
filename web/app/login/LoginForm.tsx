'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { confirmCode, requestCode, type LoginState } from './actions';

/*
 * Two screens, from real references, recoloured to the A palette:
 * - Phone: Coupang "휴대폰번호 로그인" (guide line, phone field with icon, one send button).
 * - Code: Clerk / Untitled UI / dark "Ada" verify screens (icon tile, highlighted
 *   destination, six filled boxes, resend link with countdown, 취소 + 확인).
 */

const RESEND_GAP_SEC = 60;

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
      <path d="M10.5 18.5h3" />
    </svg>
  );
}

function CodeBoxes({ onChange }: { onChange: (code: string) => void }) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''));
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const update = (next: string[]) => { setDigits(next); onChange(next.join('')); };
  const fill = (from: number, text: string) => {
    const incoming = text.replace(/\D/g, '').slice(0, 6 - from).split('');
    if (incoming.length === 0) return;
    const next = [...digits];
    incoming.forEach((digit, offset) => { next[from + offset] = digit; });
    update(next);
    refs.current[Math.min(from + incoming.length, 5)]?.focus();
  };

  return (
    <div className="otp" role="group" aria-label="인증번호 6자리">
      {digits.map((digit, index) => (
        <span key={index} className="otp-slot">
          <input
            ref={(element) => { refs.current[index] = element; }}
            value={digit}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            aria-label={`${index + 1}번째 숫자`}
            autoFocus={index === 0}
            onChange={(event) => {
              const value = event.target.value.replace(/\D/g, '');
              if (value.length > 1) { fill(index, value); return; }
              const next = [...digits];
              next[index] = value;
              update(next);
              if (value && index < 5) refs.current[index + 1]?.focus();
            }}
            onKeyDown={(event) => {
              if (event.key === 'Backspace' && !digits[index] && index > 0) refs.current[index - 1]?.focus();
            }}
            onPaste={(event) => { event.preventDefault(); fill(index, event.clipboardData.getData('text')); }}
          />
        </span>
      ))}
    </div>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, setState] = useState<LoginState>({ step: 'phone' });
  const [code, setCode] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (state.step !== 'code') return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [state.step]);

  const sendCode = (phone: string) => {
    const data = new FormData();
    data.set('phone', phone);
    startTransition(async () => { setState(await requestCode(state, data)); setCode(''); });
  };

  if (state.step === 'code') {
    const wait = Math.max(0, RESEND_GAP_SEC - Math.floor((now - state.sentAt) / 1000));
    return (
      <form
        className="verify"
        action={(data) => startTransition(async () => setState(await confirmCode(state, data)))}
      >
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="code" value={code} />
        <span className="verify-icon"><PhoneIcon /></span>
        <h1>인증번호 입력</h1>
        <p className="verify-to"><strong>{state.maskedPhone}</strong>로 보낸 6자리 번호를 입력해 주세요.</p>
        {state.devCode && <p className="dev-code">개발용 인증번호 <strong>{state.devCode}</strong></p>}

        <CodeBoxes key={state.challengeId} onChange={setCode} />
        {state.error && <p className="error" role="alert">{state.error}</p>}

        <p className="resend">
          인증번호를 받지 못했나요?{' '}
          <button type="button" className="link-button" disabled={wait > 0 || pending} onClick={() => sendCode(state.phone)}>
            {wait > 0 ? `재전송 (${wait}초)` : '재전송'}
          </button>
        </p>
        <div className="verify-actions">
          <button type="button" className="btn" onClick={() => setState({ step: 'phone' })}>취소</button>
          <button type="submit" className="btn btn-primary btn-glow" disabled={pending || code.length !== 6}>
            {pending ? '확인 중…' : '확인'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form action={(data) => startTransition(async () => setState(await requestCode(state, data)))}>
      <span className="verify-icon"><PhoneIcon /></span>
      <h1>휴대폰번호로 로그인</h1>
      <p className="guide">아임웹(ainspire.co.kr)에 등록된 번호를 입력해 주세요.</p>
      <label className="phone-field">
        <PhoneIcon />
        <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="휴대폰번호" aria-label="휴대폰번호" required />
      </label>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <button type="submit" className="btn btn-primary btn-glow btn-block" disabled={pending}>
        {pending ? '보내는 중…' : '인증번호 발송'}
      </button>
      <p className="keep-note">한 번 인증하면 이 기기에서 로그인이 유지됩니다.</p>
    </form>
  );
}
