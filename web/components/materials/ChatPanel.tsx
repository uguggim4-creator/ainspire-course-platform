'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './chat.module.css';

/**
 * 대시보드 오른쪽 아래 질문 창 (2026-12-02). 실제 사이트의 채팅 상담 모양: 둥근 단추 → 떠오르는 대화창.
 * - 자주 묻는 질문: 미리 쓴 답을 바로 보여 준다(AI를 쓰지 않음).
 * - 그 밖의 질문: /api/chat 으로 보내 AI가 열린 강의의 교재·교안으로만 답하고, 근거 절을 링크로 단다.
 * 대화는 이 화면에만 있고 저장하지 않는다.
 */
export type FaqItem = { id: string; q: string; a: string; keywords: string[] };
export type Faq = { contact: { label: string; href: string }; items: FaqItem[] };

type Source = { id: string; title: string; href: string };
type Message = { role: 'user' | 'assistant'; text: string; faq?: boolean; sources?: Source[]; error?: boolean };

const ERRORS: Record<string, string> = {
  daily: '오늘 질문 횟수를 다 썼습니다. 자주 묻는 질문은 계속 볼 수 있습니다.',
  monthly: '이번 달 AI 답변이 끝났습니다. 자주 묻는 질문은 계속 볼 수 있습니다.',
  unauthorized: '다시 로그인해 주세요.',
  forbidden: '아직 열린 강의가 없어 답할 수 없습니다.',
};

function matchFaq(items: FaqItem[], input: string): FaqItem[] {
  const text = input.replace(/\s+/g, '');
  if (text.length < 2) return [];
  return items.filter((item) => item.keywords.some((word) => text.includes(word.replace(/\s+/g, '')))).slice(0, 3);
}

const ChatIcon = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12Z" />
  </svg>
);
const CloseIcon = ({ size = 22 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
const SendIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);

export function ChatPanel({ material, faq, dailyLimit }: { material: string; faq: Faq; dailyLimit: number }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  // 대시보드 카드의 쌓임 순서에 갇히지 않게 body 맨 위층에 그린다.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const hits = useMemo(() => matchFaq(faq.items, input), [faq.items, input]);

  useEffect(() => {
    const list = listRef.current;
    if (list) requestAnimationFrame(() => { list.scrollTop = list.scrollHeight; });
  }, [messages, busy, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const showFaq = (item: FaqItem) => {
    setMessages((list) => [...list, { role: 'user', text: item.q, faq: true }, { role: 'assistant', text: item.a, faq: true }]);
    setInput('');
  };

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    const next: Message[] = [...messages, { role: 'user', text }];
    setMessages(next);
    setInput('');
    setBusy(true);
    const turns = next.filter((message) => !message.faq && !message.error).map(({ role, text: body }) => ({ role, text: body }));
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ material, turns }),
      });
      const data = (await response.json().catch(() => ({}))) as { text?: string; sources?: Source[]; left?: number; error?: string };
      if (!response.ok || !data.text) {
        const reason = data.error && ERRORS[data.error] ? ERRORS[data.error] : '답을 받지 못했습니다. 잠시 뒤 다시 물어봐 주세요.';
        setMessages((list) => [...list, { role: 'assistant', text: reason, error: true }]);
        if (data.error === 'daily') setLeft(0);
      } else {
        setMessages((list) => [...list, { role: 'assistant', text: data.text!, sources: data.sources ?? [] }]);
        if (typeof data.left === 'number') setLeft(data.left);
      }
    } catch {
      setMessages((list) => [...list, { role: 'assistant', text: '연결이 끊겼습니다. 다시 물어봐 주세요.', error: true }]);
    } finally {
      setBusy(false);
    }
  };

  if (!mounted) return null;
  return createPortal(
    <div className={styles.root}>
      {open && (
        <section className={styles.window} role="dialog" aria-label="강의 질문">
          <header className={styles.head}>
            <span className={styles.avatar} aria-hidden="true">AI</span>
            <div className={styles.headText}>
              <b>AInspire 강의 질문</b>
              <span>{left === null ? `하루 ${dailyLimit}번 · 교재·교안 기준` : `오늘 남은 질문 : ${left}`}</span>
            </div>
            <button type="button" className={styles.headClose} onClick={() => setOpen(false)} aria-label="닫기"><CloseIcon size={20} /></button>
          </header>

          <div className={styles.body} ref={listRef}>
            <div className={styles.row}>
              <span className={styles.botMark} aria-hidden="true">AI</span>
              <div className={styles.bot}>
                <p>안녕하세요. 강의 자료에 대해 궁금한 것을 물어보세요. 자주 묻는 질문은 바로 답합니다.</p>
              </div>
            </div>
            <div className={styles.chips}>
              {faq.items.map((item) => (
                <button key={item.id} type="button" onClick={() => showFaq(item)}>{item.q}</button>
              ))}
            </div>

            {messages.map((message, index) =>
              message.role === 'user' ? (
                <div key={index} className={styles.mineRow}><div className={styles.mine}><p>{message.text}</p></div></div>
              ) : (
                <div key={index} className={styles.row}>
                  <span className={styles.botMark} aria-hidden="true">AI</span>
                  <div className={`${styles.bot} ${message.error ? styles.error : ''}`}>
                    <p>{message.text}</p>
                    {message.sources && message.sources.length > 0 && (
                      <div className={styles.sources}>
                        <span>근거</span>
                        {message.sources.map((source) => <a key={source.id} href={source.href}>{source.title}</a>)}
                      </div>
                    )}
                    {message.faq && <small>자주 묻는 질문</small>}
                  </div>
                </div>
              ),
            )}
            {busy && (
              <div className={styles.row}>
                <span className={styles.botMark} aria-hidden="true">AI</span>
                <div className={`${styles.bot} ${styles.typing}`} aria-label="답을 쓰는 중"><i /><i /><i /></div>
              </div>
            )}
          </div>

          {hits.length > 0 && (
            <div className={styles.hits}>
              {hits.map((item) => <button key={item.id} type="button" onClick={() => showFaq(item)}>{item.q}</button>)}
            </div>
          )}

          <form className={styles.form} onSubmit={(event) => { event.preventDefault(); void send(); }}>
            <textarea
              ref={inputRef}
              value={input}
              maxLength={500}
              rows={1}
              placeholder="메시지 입력"
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void send(); }
              }}
            />
            <button type="submit" className={styles.send} disabled={busy || !input.trim()} aria-label="보내기"><SendIcon /></button>
          </form>
          <a className={styles.contact} href={faq.contact.href} target="_blank" rel="noreferrer">{faq.contact.label}</a>
        </section>
      )}

      <button
        type="button"
        className={`${styles.launcher} ${open ? styles.launcherOpen : ''}`}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? '질문 창 닫기' : '질문 창 열기'}
      >
        {open ? <CloseIcon /> : <ChatIcon />}
      </button>
    </div>,
    document.body,
  );
}
