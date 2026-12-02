/**
 * 질문 창을 보일지.
 * - 운영: CHATBOT_ENABLED=1 과 ANTHROPIC_API_KEY 가 둘 다 있어야 켜진다(운영에서 가짜 답이 나가지 않게).
 * - 로컬 개발: 늘 켜진다. 키가 없으면 가짜 답으로 돈다(lib/chat/claude.ts).
 * 환경변수는 앞뒤 공백·줄바꿈을 잘라 읽는다(PowerShell로 넣으면 끝에 \r이 붙는다, 2026-12-02).
 */
export const envValue = (name: string) => process.env[name]?.trim() ?? '';

export function chatEnabled(): boolean {
  if (process.env.NODE_ENV !== 'production') return true;
  return envValue('CHATBOT_ENABLED') === '1' && Boolean(envValue('ANTHROPIC_API_KEY'));
}
