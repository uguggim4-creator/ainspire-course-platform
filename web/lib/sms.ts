import 'server-only';
import { isMockMode } from './members';

/**
 * Sends the login code by SMS. No provider is connected yet (to be chosen:
 * Solapi, NHN Cloud, ...). In mock mode the code is returned so the login page
 * can show it; it is never logged.
 */
export type SendResult = { sent: true; devCode?: string } | { sent: false };

export async function sendLoginCode(phone: string, code: string): Promise<SendResult> {
  if (isMockMode()) return { sent: true, devCode: code };
  // TODO(provider): call the chosen SMS API here with a sender number registered to AInspire.
  void phone;
  return { sent: false };
}
