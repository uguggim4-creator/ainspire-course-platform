'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './chat.module.css';
import { IDLE_RESET_MS, loadChat, saveChat, startNew, type ChatState } from './chatStore';

/**
 * 대시보드 오른쪽 아래 질문 창 (2026-12-02). 실제 서비스의 채팅 상담 모양:
 * 둥근 단추 → 떠오르는 창. 처음 화면(인사 + 자주 묻는 질문)과 대화 화면을 나누고, 대화 화면에는 돌아가기.
 * - 자주 묻는 질문: 미리 쓴 답을 바로 보여 준다(AI를 쓰지 않음).
 * - 그 밖의 질문: /api/chat 으로 보내 AI가 열린 강의의 교재·교안으로만 답하고, 근거 절을 링크로 단다.
 * 대화는 이 화면에만 있고 저장하지 않는다. 하루 횟수는 다 썼을 때만 알린다.
 */
export type FaqItem = { id: string; q: string; a: string; keywords: string[] };
export type Faq = { contact: { label: string; href: string }; items: FaqItem[] };

type Source = { id: string; title: string; href: string };
type Message = { role: 'user' | 'assistant'; text: string; faq?: boolean; sources?: Source[]; error?: boolean };

const ERRORS: Record<string, string> = {
  daily: '오늘 질문할 수 있는 횟수를 다 썼습니다. 자주 묻는 질문은 계속 볼 수 있습니다.',
  monthly: '이번 달 AI 답변이 끝났습니다. 자주 묻는 질문은 계속 볼 수 있습니다.',
  unauthorized: '다시 로그인해 주세요.',
  forbidden: '아직 열린 강의가 없어 답할 수 없습니다.',
};

function matchFaq(items: FaqItem[], input: string): FaqItem[] {
  const text = input.replace(/\s+/g, '');
  if (text.length < 2) return [];
  return items.filter((item) => item.keywords.some((word) => text.includes(word.replace(/\s+/g, '')))).slice(0, 3);
}

/* 선 아이콘(24 그리드, 1.75 굵기) */
function Icon({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
const I = {
  chat: 'M7.9 20A9 9 0 1 0 4 16.1L2 22Z',
  close: 'M18 6 6 18M6 6l12 12',
  back: 'm15 18-6-6 6-6',
  next: 'm9 18 6-6-6-6',
  send: 'm5 12 7-7 7 7M12 19V5',
  doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6M16 13H8M16 17H8',
  history: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l4 2',
  compose: 'M12 20h9M16.4 3.6a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z',
};

const when = (time: number) => new Intl.DateTimeFormat('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(time));

function Mark({ size = 28 }: { size?: number }) {
  return <img className={styles.mark} src="/brand-mark.png" alt="" width={size} height={size} />;
}

export function ChatPanel({ material, faq, userKey }: { material: string; faq: Faq; userKey: string }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<'home' | 'chat'>('home');
  // 대화는 이 기기의 브라우저에만 보관한다(chatStore.ts). 처음 그릴 때 불러오고, 바뀔 때마다 저장한다.
  const [chat, setChat] = useState<ChatState>({ current: { messages: [], updatedAt: 0 }, previous: null });
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { setChat(loadChat(userKey)); setLoaded(true); }, [userKey]);
  useEffect(() => { if (loaded) saveChat(userKey, chat); }, [chat, loaded, userKey]);
  const messages: Message[] = chat.current.messages;
  const setMessages = (update: (list: Message[]) => Message[]) =>
    setChat((state) => ({ ...state, current: { messages: update(state.current.messages), updatedAt: Date.now() } }));
  const newConversation = () => { setChat((state) => startNew(state)); setView('home'); };
  const openPrevious = () => {
    setChat((state) => (state.previous ? { current: state.previous, previous: state.current.messages.length ? state.current : null } : state));
    setView('chat');
  };
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  // 대시보드 카드의 쌓임 순서에 갇히지 않게 body 맨 위층에 그린다.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const hits = useMemo(() => matchFaq(faq.items, input), [faq.items, input]);

  useEffect(() => {
    const list = listRef.current;
    if (list) requestAnimationFrame(() => { list.scrollTop = list.scrollHeight; });
  }, [messages, busy, view, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, view]);

  const showFaq = (item: FaqItem) => {
    setMessages((list) => [...list, { role: 'user', text: item.q, faq: true }, { role: 'assistant', text: item.a, faq: true }]);
    setInput('');
    setView('chat');
  };

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    const next: Message[] = [...messages, { role: 'user', text }];
    setMessages(() => next);
    setInput('');
    setView('chat');
    setBusy(true);
    // AI에는 이 대화의 최근 질문·답 2쌍만 보낸다(이어 묻기에는 충분, 주제가 바뀌어도 앞 내용이 덜 섞인다).
    const turns = next.filter((message) => !message.faq && !message.error).map(({ role, text: body }) => ({ role, text: body })).slice(-5);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ material, turns }),
      });
      const data = (await response.json().catch(() => ({}))) as { text?: string; sources?: Source[]; error?: string };
      if (!response.ok || !data.text) {
        const reason = data.error && ERRORS[data.error] ? ERRORS[data.error] : '답을 받지 못했습니다. 잠시 뒤 다시 물어봐 주세요.';
        setMessages((list) => [...list, { role: 'assistant', text: reason, error: true }]);
      } else {
        setMessages((list) => [...list, { role: 'assistant', text: data.text!, sources: data.sources ?? [] }]);
      }
    } catch {
      setMessages((list) => [...list, { role: 'assistant', text: '연결이 끊겼습니다. 다시 물어봐 주세요.', error: true }]);
    } finally {
      setBusy(false);
    }
  };

  const composer = (
    <>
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
          placeholder="질문을 입력하세요"
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void send(); }
          }}
        />
        <button type="submit" className={styles.send} disabled={busy || !input.trim()} aria-label="보내기"><Icon d={I.send} size={18} /></button>
      </form>
    </>
  );

  if (!mounted) return null;
  return createPortal(
    <div className={styles.root}>
      {open && (
        <section className={styles.window} role="dialog" aria-label="AInspire 강의 도우미">
          <header className={styles.head}>
            {view === 'chat' ? (
              <button type="button" className={styles.iconBtn} onClick={() => setView('home')} aria-label="돌아가기" title="돌아가기"><Icon d={I.back} /></button>
            ) : null}
            <Mark size={view === 'chat' ? 26 : 30} />
            <div className={styles.headText}>
              <b>AInspire</b>
              <span>강의 도우미</span>
            </div>
            {view === 'chat' && messages.length > 0 && (
              <button type="button" className={styles.newBtn} onClick={newConversation} title="새 대화"><Icon d={I.compose} size={16} /><span>새 대화</span></button>
            )}
            <button type="button" className={styles.iconBtn} onClick={() => setOpen(false)} aria-label="닫기" title="닫기"><Icon d={I.close} /></button>
          </header>

          {view === 'home' ? (
            <div className={styles.home}>
              <div className={styles.hello}>
                <h2>무엇을 도와드릴까요?</h2>
                <p>교재·교안 기준 AI 답변</p>
              </div>
              {messages.length > 0 && (
                <button type="button" className={styles.resume} onClick={() => setView('chat')}>
                  <Icon d={I.history} size={18} />
                  <span>
                    <b>이어서 대화</b>
                    <small>{messages[messages.length - 1].text}</small>
                  </span>
                  <Icon d={I.next} size={18} />
                </button>
              )}
              {chat.previous && (
                <button type="button" className={`${styles.resume} ${styles.previous}`} onClick={openPrevious}>
                  <Icon d={I.history} size={18} />
                  <span>
                    <b>이전 대화 · {when(chat.previous.updatedAt)}</b>
                    <small>{chat.previous.messages.find((message) => message.role === 'user')?.text ?? ''}</small>
                  </span>
                  <Icon d={I.next} size={18} />
                </button>
              )}
              <div className={styles.card}>
                <p className={styles.cardTitle}>자주 묻는 질문</p>
                {faq.items.map((item) => (
                  <button key={item.id} type="button" className={styles.faqRow} onClick={() => showFaq(item)}>
                    <span>{item.q}</span>
                    <Icon d={I.next} size={16} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className={styles.thread} ref={listRef}>
              {messages.map((message, index) =>
                message.role === 'user' ? (
                  <div key={index} className={styles.mineRow}><div className={styles.mine}>{message.text}</div></div>
                ) : (
                  <div key={index} className={styles.botRow}>
                    <Mark size={26} />
                    <div className={styles.botCol}>
                      <div className={`${styles.bot} ${message.error ? styles.error : ''}`}>{message.text}</div>
                      {message.sources && message.sources.length > 0 && (
                        <div className={styles.sources}>
                          <p>참고한 자료</p>
                          {message.sources.map((source) => (
                            <a key={source.id} href={source.href}><Icon d={I.doc} size={15} /><span>{source.title}</span></a>
                          ))}
                        </div>
                      )}
                      {message.faq && <small className={styles.tag}>자주 묻는 질문</small>}
                    </div>
                  </div>
                ),
              )}
              {busy && (
                <div className={styles.botRow}>
                  <Mark size={26} />
                  <div className={`${styles.bot} ${styles.typing}`} aria-label="답을 쓰는 중"><i /><i /><i /></div>
                </div>
              )}
            </div>
          )}

          <div className={styles.foot}>
            {composer}
            <a className={styles.contact} href={faq.contact.href} target="_blank" rel="noreferrer">{faq.contact.label}</a>
          </div>
        </section>
      )}

      <button
        type="button"
        className={`${styles.launcher} ${open ? styles.launcherOpen : ''}`}
        onClick={() => {
          // 화면을 오래 열어 둔 채 다시 열 때도 12시간 규칙을 지킨다.
          if (!open) setChat((state) => (state.current.messages.length && Date.now() - state.current.updatedAt > IDLE_RESET_MS ? startNew(state) : state));
          setOpen((value) => !value);
        }}
        aria-expanded={open}
        aria-label={open ? '도우미 닫기' : '도우미 열기'}
      >
        <Icon d={open ? I.close : I.chat} size={24} />
      </button>
    </div>,
    document.body,
  );
}
