/**
 * 질문 창을 보일지.
 * - 운영: CHATBOT_ENABLED=1 과 ANTHROPIC_API_KEY 가 둘 다 있어야 켜진다(운영에서 가짜 답이 나가지 않게).
 * - 로컬 개발: 늘 켜진다. 키가 없으면 가짜 답으로 돈다(lib/chat/claude.ts).
 */
export function chatEnabled(): boolean {
  if (process.env.NODE_ENV !== 'production') return true;
  return process.env.CHATBOT_ENABLED === '1' && Boolean(process.env.ANTHROPIC_API_KEY);
}
