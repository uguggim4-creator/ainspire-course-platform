import 'server-only';
import { isMockMode } from './members';
import type { SendResult } from './sms';

/**
 * Sends the login code by email through Resend (REST API, https://resend.com/docs/api-reference/emails/send-email).
 *
 * - RESEND_API_KEY comes from the Vercel Marketplace integration; the sender
 *   domain is RESEND_EMAIL_DOMAIN (ainspire.co.kr, verified in Resend).
 * - The demo email never gets a real mail; in mock mode its code is returned
 *   so the login page can show it.
 * - Nothing secret, no address and no code is logged.
 */

const DEMO_EMAILS = new Set(['demo.student@example.com']);

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

export async function sendLoginCodeEmail(email: string, code: string): Promise<SendResult> {
  if (DEMO_EMAILS.has(email)) return isMockMode() ? { sent: true, devCode: code } : { sent: false };
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error(JSON.stringify({ scope: 'mail', event: 'resend_not_configured' }));
    return { sent: false };
  }
  const domain = process.env.RESEND_EMAIL_DOMAIN?.trim() || 'ainspire.co.kr';
  const safeCode = escapeHtml(code);
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: `AInspire <no-reply@${domain}>`,
        to: [email],
        subject: `[AInspire] 인증번호 ${code}`,
        text: `AInspire 5기 강의실 로그인 인증번호\n\n${code}\n\n3분 안에 입력해 주세요. 요청하지 않았다면 이 메일을 무시해 주세요.`,
        html: `<div style="font-family:sans-serif;color:#1a1530;line-height:1.6">`
          + `<p style="margin:0 0 12px">AInspire 5기 강의실 로그인 인증번호</p>`
          + `<p style="margin:0 0 12px;font-size:28px;font-weight:700;letter-spacing:6px;color:#6020ff">${safeCode}</p>`
          + `<p style="margin:0;color:#555">3분 안에 입력해 주세요. 요청하지 않았다면 이 메일을 무시해 주세요.</p></div>`,
      }),
    });
    if (response.ok) return { sent: true };
    const body = await response.json().catch(() => ({}));
    console.error(JSON.stringify({ scope: 'mail', event: 'resend_failed', status: response.status, name: body?.name }));
    return { sent: false };
  } catch (error) {
    console.error(JSON.stringify({ scope: 'mail', event: 'resend_exception', error: String(error) }));
    return { sent: false };
  }
}

/** One plain mail through Resend (5기 결제자 안내 메일). Logs no address. */
export async function sendMail(to: string, subject: string, text: string, html: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error(JSON.stringify({ scope: 'mail', event: 'resend_not_configured' }));
    return false;
  }
  const domain = process.env.RESEND_EMAIL_DOMAIN?.trim() || 'ainspire.co.kr';
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: `AInspire <no-reply@${domain}>`, to: [to], subject, text, html }),
    });
    if (response.ok) return true;
    const body = await response.json().catch(() => ({}));
    console.error(JSON.stringify({ scope: 'mail', event: 'resend_failed', status: response.status, name: body?.name }));
    return false;
  } catch (error) {
    console.error(JSON.stringify({ scope: 'mail', event: 'resend_exception', error: String(error) }));
    return false;
  }
}
