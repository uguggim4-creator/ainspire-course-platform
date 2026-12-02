import 'server-only';
import { createHash } from 'node:crypto';
import { ChatPanel, type Faq } from '@/components/materials/ChatPanel';
import faq from '@/content/faq.json';
import { chatEnabled } from './enabled';

/**
 * 대시보드 오른쪽 아래 질문 창. 꺼져 있으면 아무것도 넣지 않는다. ref는 lib/chat/material.ts 참고.
 * userKey: 브라우저에 대화를 회원별로 따로 둘 때 쓰는 이름. 회원 id를 그대로 남기지 않게 해시로 만든다.
 */
export function chatSlot(ref: string, userId: string) {
  if (!chatEnabled()) return undefined;
  const userKey = createHash('sha256').update(`chat:${userId}`).digest('hex').slice(0, 20);
  return <ChatPanel material={ref} faq={faq as Faq} userKey={userKey} />;
}
