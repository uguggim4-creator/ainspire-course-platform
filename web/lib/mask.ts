/** "wookjong00@gmail.com" → "ab*******@gmail.com": enough to tell accounts apart without showing the address. */
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return email.slice(0, 2) + '***';
  return `${local.slice(0, 2)}${'*'.repeat(Math.max(3, local.length - 2))}@${domain}`;
}
