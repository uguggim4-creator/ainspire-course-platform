'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import styles from './materials.module.css';

/**
 * 교재·교안 위쪽 줄의 「질문」 창 (2026-12-02).
 * - 자주 묻는 질문: 미리 쓴 답을 바로 보여 준다(AI를 쓰지 않음).
 * - 그 밖의 질문: /api/chat 으로 보내 AI가 지금 보는 교안으로만 답한다. 답이 기댄 절을 링크로 단다.
 * 대화는 이 화면에만 있고 저장하지 않는다.
 */
export type FaqItem = { id: string; q: string; a: string; keywords: string[] };
export type Faq = { contact: { label: string; href: string }; items: FaqItem[] };

type Source = { id: string; title: string; href: string };
type Message = { role: 'user' | 'assistant'; text: string; faq?: boolean; sources?: Source[]; error?: boolean };

const ERRORS: Record<string, string> = {
  daily: '오늘 질문 횟수를 다 썼습니다.',
  monthly: '이번 달 AI 답변이 끝났습니다. 자주 묻는 질문은 계속 볼 수 있습니다.',
  unauthorized: '다시 로그인해 주세요.',
  forbidden: '이 자료에는 질문할 수 없습니다.',
};

function matchFaq(items: FaqItem[], input: string): FaqItem[] {
  const text = input.replace(/\s+/g, '');
  if (text.length < 2) return [];
  return items.filter((item) => item.keywords.some((word) => text.includes(word.replace(/\s+/g, '')))).slice(0, 3);
}

export function ChatPanel({ material, faq, dailyLimit }: { material: string; faq: Faq; dailyLimit: number }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const hits = useMemo(() => matchFaq(faq.items, input), [faq.items, input]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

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
    const slide = document.querySelector('[data-slide][data-active="true"] h2, [data-slide][data-active="true"] h1')?.textContent?.trim() ?? null;
    const turns = next.filter((message) => !message.faq && !message.error).map(({ role, text: body }) => ({ role, text: body }));
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ material, slide, turns }),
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

  return (
    <>
      <button type="button" className={styles.chatOpen} onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        질문
      </button>
      {open && (
        <aside className={styles.chatPanel} aria-label="질문">
          <div className={styles.chatHead}>
            <b>질문</b>
            <span>{left === null ? `하루 ${dailyLimit}번` : `오늘 남은 질문 : ${left}`}</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="닫기">닫기</button>
          </div>

          <div className={styles.chatList} ref={listRef}>
            {messages.length === 0 && (
              <div className={styles.chatFaq}>
                <p>자주 묻는 질문</p>
                {faq.items.map((item) => (
                  <button key={item.id} type="button" onClick={() => showFaq(item)}>{item.q}</button>
                ))}
                <p className={styles.chatHint}>그 밖의 질문은 아래에 적으면 AI가 지금 보는 교안으로 답합니다.</p>
              </div>
            )}
            {messages.map((message, index) => (
              <div key={index} className={message.role === 'user' ? styles.chatMine : `${styles.chatTheirs} ${message.error ? styles.chatError : ''}`}>
                <p>{message.text}</p>
                {message.sources && message.sources.length > 0 && (
                  <div className={styles.chatSources}>
                    {message.sources.map((source) => (
                      <a key={source.id} href={source.href}>{source.title}</a>
                    ))}
                  </div>
                )}
                {message.faq && message.role === 'assistant' && <small>자주 묻는 질문</small>}
              </div>
            ))}
            {busy && <div className={`${styles.chatTheirs} ${styles.chatBusy}`}><p>답을 쓰는 중</p></div>}
          </div>

          {hits.length > 0 && (
            <div className={styles.chatHits}>
              {hits.map((item) => (
                <button key={item.id} type="button" onClick={() => showFaq(item)}>{item.q}</button>
              ))}
            </div>
          )}

          <form className={styles.chatForm} onSubmit={(event) => { event.preventDefault(); void send(); }}>
            <textarea
              ref={inputRef}
              value={input}
              maxLength={500}
              rows={2}
              placeholder="교안 내용 질문"
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void send(); }
              }}
            />
            <button type="submit" disabled={busy || !input.trim()}>보내기</button>
          </form>
          <a className={styles.chatContact} href={faq.contact.href} target="_blank" rel="noreferrer">{faq.contact.label}</a>
        </aside>
      )}
    </>
  );
}
