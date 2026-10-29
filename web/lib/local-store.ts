'use client';

/**
 * Browser-only study state (notes, practice answers, completion marks).
 * Not synced anywhere: it disappears with site data and does not follow the
 * learner to another device. Replace with a server store once a DB exists.
 */
const PREFIX = 'ainspire5:';

export function readLocal(key: string, fallback = ''): string {
  try {
    return window.localStorage.getItem(PREFIX + key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeLocal(key: string, value: string): void {
  try {
    if (value) window.localStorage.setItem(PREFIX + key, value);
    else window.localStorage.removeItem(PREFIX + key);
  } catch {
    // Storage can be blocked (private mode, quota); study still works without saving.
  }
}
