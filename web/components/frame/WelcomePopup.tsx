'use client';

import { useEffect, useState } from 'react';
import styles from './welcome.module.css';

/**
 * 처음 들어온 수강생에게 한 번 뜨는 5기 안내 (사용자 지시 2026-12-15, 안내 메일과 같은 내용).
 * "확인"을 누르면 이 브라우저에 기억해 다시 뜨지 않는다. 내용을 바꾸면 KEY의 날짜를 바꿔 다시 띄운다.
 */
const KEY = 'gen5-welcome-2026-12-15';
export const OPEN_CHAT = { href: 'https://open.kakao.com/o/gMFTIz1i', code: '009730' };

export function WelcomePopup() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try { if (!localStorage.getItem(KEY)) setOpen(true); } catch { /* storage blocked: skip the popup */ }
  }, []);
  if (!open) return null;
  const close = () => {
    try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ }
    setOpen(false);
  };
  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true" aria-labelledby="welcome-title"
      onKeyDown={(event) => { if (event.key === 'Escape') close(); }}>
      <div className={styles.box}>
        <h3 id="welcome-title">AInspire 5기 수강 안내</h3>
        <dl className={styles.rows}>
          <div><dt>강의 공개</dt><dd>12월 18일(금)부터 매주 금요일 한 주차씩</dd></div>
          <div><dt>5기 수강생 채팅방</dt><dd><a href={OPEN_CHAT.href} target="_blank" rel="noopener">오픈채팅 입장</a></dd></div>
          <div><dt>참여코드</dt><dd className={styles.code}>{OPEN_CHAT.code}</dd></div>
        </dl>
        <button type="button" className={styles.ok} autoFocus onClick={close}>확인</button>
      </div>
    </div>
  );
}
