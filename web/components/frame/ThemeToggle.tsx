'use client';

import { useEffect, useState } from 'react';
import { THEME_KEY } from '@/lib/theme';

/** Switches between the dark default and the light theme, remembered on this device. */
export function ThemeToggle({ className }: { className?: string }) {
  const [light, setLight] = useState(false);
  useEffect(() => { setLight(document.documentElement.dataset.theme === 'light'); }, []);

  const toggle = () => {
    const next = !light;
    setLight(next);
    if (next) document.documentElement.dataset.theme = 'light';
    else delete document.documentElement.dataset.theme;
    try { localStorage.setItem(THEME_KEY, next ? 'light' : 'dark'); } catch { /* storage blocked */ }
  };

  return (
    <button type="button" className={className} onClick={toggle} aria-pressed={light} title={light ? '다크 모드로' : '화이트 모드로'}>
      {light ? '◐ 다크' : '○ 화이트'}
    </button>
  );
}
