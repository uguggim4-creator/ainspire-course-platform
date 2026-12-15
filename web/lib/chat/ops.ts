/**
 * The chat's reply when no document answers the question (사용자 지시 2026-12-15).
 * Shared by the server prompt (claude.ts) and the panel, which puts the 운영팀
 * 카톡 link (content/faq.json `contact`) under any answer containing it.
 */
export const OPS_REPLY = '잘 모르겠습니다. 운영팀에 물어봐 주세요.';
/** Any answer with this phrase gets the 카톡 link (also the personal-request answers of rule 6). */
export const OPS_ASK = '운영팀에 물어봐 주세요';
