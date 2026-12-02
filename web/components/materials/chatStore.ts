/**
 * 질문 창 대화 보관 (2026-12-02, 사용자 결정).
 * - 서버에는 저장하지 않고 이 기기의 브라우저(localStorage)에만 둔다. 회원마다 따로(회원 id의 해시로 구분).
 * - 강의 자료에 갔다 오거나 새로고침해도 남는다.
 * - 마지막 대화 뒤 12시간이 지나면 새 대화로 시작하고, 앞 대화는 「이전 대화」로 하나만 남긴다.
 * - 「새 대화」를 누르면 지금 대화를 「이전 대화」로 넘기고 비운다.
 * - 로그인 화면에 오면(로그아웃·세션 만료) 모든 회원의 대화를 지운다.
 * 브라우저 저장소를 못 쓰는 환경(사생활 보호 창 등)에서는 조용히 메모리만 쓴다.
 */
export type StoredMessage = { role: 'user' | 'assistant'; text: string; faq?: boolean; sources?: { id: string; title: string; href: string }[]; error?: boolean };
export type Conversation = { messages: StoredMessage[]; updatedAt: number };
export type ChatState = { current: Conversation; previous: Conversation | null };

const PREFIX = 'ainspire-chat:';
export const IDLE_RESET_MS = 12 * 3600_000;
const EMPTY = (): Conversation => ({ messages: [], updatedAt: 0 });

export function loadChat(userKey: string, now = Date.now()): ChatState {
  let state: ChatState = { current: EMPTY(), previous: null };
  try {
    const raw = window.localStorage.getItem(PREFIX + userKey);
    if (raw) {
      const parsed = JSON.parse(raw) as ChatState;
      if (Array.isArray(parsed?.current?.messages)) state = { current: parsed.current, previous: parsed.previous?.messages?.length ? parsed.previous : null };
    }
  } catch {
    /* 저장소를 못 쓰면 빈 대화 */
  }
  if (state.current.messages.length && now - state.current.updatedAt > IDLE_RESET_MS) {
    state = { current: EMPTY(), previous: state.current };
  }
  return state;
}

export function saveChat(userKey: string, state: ChatState): void {
  try {
    window.localStorage.setItem(PREFIX + userKey, JSON.stringify(state));
  } catch {
    /* 저장 실패는 무시(그 화면 안에서는 계속 보인다) */
  }
}

/** 「새 대화」: 지금 대화를 「이전 대화」로 넘기고 비운다. 빈 대화면 그대로. */
export function startNew(state: ChatState): ChatState {
  if (!state.current.messages.length) return state;
  return { current: EMPTY(), previous: state.current };
}

/** 로그인 화면에서 부른다: 이 기기에 남은 모든 회원의 대화를 지운다. */
export function clearAllChats(): void {
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key?.startsWith(PREFIX)) keys.push(key);
    }
    keys.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    /* 무시 */
  }
}
