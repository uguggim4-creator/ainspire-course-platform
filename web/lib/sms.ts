import 'server-only';
import { createHmac } from 'node:crypto';
import { DEMO_ACCOUNTS, isMockMode } from './members';

/**
 * Sends the login code by SMS through Naver Cloud SENS (signature v2), modelled
 * on the Fraverse sender (I:\dev\API_connector\lib\sms\ncp-sens.ts).
 *
 * - Synthetic demo numbers never get a real SMS; in mock mode their code is
 *   returned so the login page can show it.
 * - Keys come from NCP_ACCESS_KEY / NCP_SECRET_KEY / NCP_SERVICE_ID /
 *   NCP_CALLING_NUMBER. Nothing secret, no phone number and no code is logged.
 */
export type SendResult = { sent: true; devCode?: string } | { sent: false };

const DEMO_PHONES = new Set(DEMO_ACCOUNTS.map((account) => account.phone.replace(/\D/g, '')));

function sensConfig() {
  const accessKey = process.env.NCP_ACCESS_KEY?.trim();
  const secretKey = process.env.NCP_SECRET_KEY?.trim();
  const serviceId = process.env.NCP_SERVICE_ID?.trim();
  const from = process.env.NCP_CALLING_NUMBER?.replace(/\D/g, '');
  return accessKey && secretKey && serviceId && from ? { accessKey, secretKey, serviceId, from } : null;
}

async function sendViaSens(phone: string, content: string): Promise<boolean> {
  const config = sensConfig();
  if (!config) return false;
  // Service ID is used raw (with its colons) in both the URL and the signature, as SENS expects.
  const path = `/sms/v2/services/${config.serviceId}/messages`;
  const timestamp = Date.now().toString();
  const signature = createHmac('sha256', config.secretKey)
    .update(`POST ${path}\n${timestamp}\n${config.accessKey}`)
    .digest('base64');
  try {
    const response = await fetch(`https://sens.apigw.ntruss.com${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'x-ncp-apigw-timestamp': timestamp,
        'x-ncp-iam-access-key': config.accessKey,
        'x-ncp-apigw-signature-v2': signature,
      },
      body: JSON.stringify({ type: 'SMS', contentType: 'COMM', countryCode: '82', from: config.from, content, messages: [{ to: phone }] }),
    });
    if (response.status === 202) return true;
    const body = await response.json().catch(() => ({}));
    console.error(JSON.stringify({ scope: 'sms', event: 'sens_failed', status: response.status, statusName: body?.statusName ?? body?.error?.message }));
    return false;
  } catch (error) {
    console.error(JSON.stringify({ scope: 'sms', event: 'sens_exception', error: String(error) }));
    return false;
  }
}

export async function sendLoginCode(phone: string, code: string): Promise<SendResult> {
  if (DEMO_PHONES.has(phone)) return isMockMode() ? { sent: true, devCode: code } : { sent: false };
  return (await sendViaSens(phone, `[AInspire] 인증번호 ${code}`)) ? { sent: true } : { sent: false };
}
