'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { clearAllChats } from '@/components/materials/chatStore';
import { confirmCode, requestCode, type LoginState } from './actions';

/*
 * Two screens, from real references, recoloured to the A palette (flat, no icon
 * tiles, wide card — operator feedback 2026-10-29):
 * - Phone: Coupang "휴대폰번호 로그인" (guide line, phone field, one send button).
 * - Code: Clerk / Untitled UI / dark "Ada" verify screens (highlighted destination,
 *   six filled boxes, resend link, 취소 + 확인). Sending moves here at once; the
 *   wait and the 3-minute countdown happen on this screen.
 */

const RESEND_GAP_SEC = 60;
const CODE_TTL_SEC = 180; // lib/otp.ts CODE_TTL_MS

/** Same rule as normalizePhone in lib/members.ts, for the screen only. */
function maskPhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('82')) digits = `0${digits.slice(2)}`;
  return /^01[016789][0-9]{7,8}$/.test(digits) ? `${digits.slice(0, 3)}-****-${digits.slice(-4)}` : null;
}

/** Digits as typed → "010-1234-5678" (old 10-digit 011 etc.: "011-123-4567"). */
function formatPhone(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('82')) digits = `0${digits.slice(2)}`;
  digits = digits.slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  const mid = digits.length === 10 && !digits.startsWith('010') ? 6 : 7;
  return `${digits.slice(0, 3)}-${digits.slice(3, mid)}-${digits.slice(mid)}`;
}

const clock =(sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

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
  // Set the moment 인증번호 발송 is pressed; the code screen shows while the text is sent.
  const [sending, setSending] = useState<{ phone: string; masked: string } | null>(null);
  const [sentAt, setSentAt] = useState(0); // client clock, for the 3-minute and resend countdowns
  const [code, setCode] = useState('');
  const [phoneText, setPhoneText] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const [pending, startTransition] = useTransition();
  const onCodeScreen = state.step === 'code' || sending !== null;

  // 로그인 화면에 왔다 = 로그아웃했거나 세션이 끝났다: 이 기기에 남은 질문 창 대화를 지운다.
  useEffect(() => { clearAllChats(); }, []);

  useEffect(() => {
    if (!onCodeScreen) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [onCodeScreen]);

  const send = (phone: string, masked: string) => {
    const data = new FormData();
    data.set('phone', phone);
    setSending({ phone, masked });
    setCode('');
    startTransition(async () => {
      const result = await requestCode(state, data);
      setState(result);
      if (result.step === 'code') { setSentAt(Date.now()); setNow(Date.now()); }
      setSending(null);
    });
  };

  if (onCodeScreen) {
    const isSending = sending !== null;
    const masked = sending?.masked ?? (state.step === 'code' ? state.maskedPhone : '');
    const phone = sending?.phone ?? (state.step === 'code' ? state.phone : '');
    const elapsed = Math.floor((now - sentAt) / 1000);
    const left = isSending ? CODE_TTL_SEC : Math.max(0, CODE_TTL_SEC - elapsed);
    const resendWait = isSending ? RESEND_GAP_SEC : Math.max(0, RESEND_GAP_SEC - elapsed);
    const expired = !isSending && left === 0;
    return (
      <form
        className="verify"
        action={(data) => startTransition(async () => setState(await confirmCode(state, data)))}
      >
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="code" value={code} />
        <h1>인증번호 입력</h1>
        <p className="verify-to">
          <strong>{masked}</strong>{isSending ? '로 인증번호를 보내고 있어요…' : '로 보낸 6자리 번호를 입력해 주세요.'}
        </p>
        {state.step === 'code' && state.devCode && !isSending && <p className="dev-code">개발용 인증번호 <strong>{state.devCode}</strong></p>}

        <CodeBoxes key={state.step === 'code' ? state.challengeId : 'sending'} onChange={setCode} />
        {expired
          ? <p className="error" role="alert">입력 시간이 지났어요. 재전송을 눌러 새 번호를 받아 주세요.</p>
          : state.step === 'code' && state.error && !isSending && <p className="error" role="alert">{state.error}</p>}

        <p className="resend">
          <span className="timer" aria-live="off">남은 시간 <strong>{clock(left)}</strong></span>
          <span>
            받지 못했나요?{' '}
            <button type="button" className="link-button" disabled={isSending || pending || (resendWait > 0 && !expired)} onClick={() => send(phone, masked)}>
              {resendWait > 0 && !expired && !isSending ? `재전송 (${resendWait}초)` : '재전송'}
            </button>
          </span>
        </p>
        <div className="verify-actions">
          <button type="button" className="btn" onClick={() => { setSending(null); setState({ step: 'phone' }); }}>취소</button>
          <button type="submit" className="btn btn-primary" disabled={isSending || pending || expired || code.length !== 6}>
            {pending && !isSending ? '확인 중…' : '확인'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const raw = String(new FormData(event.currentTarget).get('phone') ?? '');
        const masked = maskPhone(raw);
        if (!masked) { setState({ step: 'phone', error: '휴대폰 번호를 확인해 주세요.' }); return; }
        send(raw, masked);
      }}
    >
      <h1>휴대폰번호로 로그인</h1>
      <p className="guide">아임웹(ainspire.co.kr)에 등록된 번호를 입력해 주세요.</p>
      <label className="phone-field">
        <input name="phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="010-0000-0000" aria-label="휴대폰번호" maxLength={13} required value={phoneText} onChange={(event) => setPhoneText(formatPhone(event.target.value))} />
      </label>
      {state.step === 'phone' && state.error && <p className="error" role="alert">{state.error}</p>}
      <button type="submit" className="btn btn-primary btn-block">인증번호 발송</button>
      <p className="keep-note">한 번 인증하면 이 기기에서 로그인이 유지됩니다.</p>
    </form>
  );
}
