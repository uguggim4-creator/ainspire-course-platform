import 'server-only';
import { ChatPanel, type Faq } from '@/components/materials/ChatPanel';
import faq from '@/content/faq.json';
import { chatEnabled } from './enabled';
import { DAILY_LIMIT } from './usage';

/** 교재·교안 위쪽 줄에 넣을 「질문」 창. 꺼져 있으면 아무것도 넣지 않는다. ref는 lib/chat/material.ts 참고. */
export function chatSlot(ref: string) {
  if (!chatEnabled()) return undefined;
  return <ChatPanel material={ref} faq={faq as Faq} dailyLimit={DAILY_LIMIT} />;
}
