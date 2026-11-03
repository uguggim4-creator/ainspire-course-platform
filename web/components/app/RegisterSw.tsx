'use client';

import { useEffect } from 'react';

/** Registers public/sw.js (installable app, see app/manifest.ts). */
export function RegisterSw() {
  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);
  return null;
}
