'use client';

import { useEffect, useState } from 'react';
import { THEME_KEY } from '@/lib/theme';
import { InlineIcon } from './Icon';

const THEME_EVENT = 'gen5:theme-change';

/** Switches between the dark default and the light theme, remembered on this device. */
export function ThemeToggle({ className, iconOnly = false }: { className?: string; iconOnly?: boolean }) {
  const [light, setLight] = useState(false);

  useEffect(() => {
    const sync = () => setLight(document.documentElement.dataset.theme === 'light');
    sync();
    window.addEventListener(THEME_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(THEME_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggle = () => {
    const next = !light;
    setLight(next);
    if (next) document.documentElement.dataset.theme = 'light';
    else delete document.documentElement.dataset.theme;
    try { localStorage.setItem(THEME_KEY, next ? 'light' : 'dark'); } catch { /* storage blocked */ }
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  return (
    <button type="button" className={className} onClick={toggle} aria-pressed={light} title={light ? '다크 모드로' : '화이트 모드로'} aria-label={iconOnly ? (light ? '다크 모드로' : '화이트 모드로') : undefined}>
      <InlineIcon name={light ? 'moon' : 'sun'} />{!iconOnly && (light ? ' 다크' : ' 화이트')}
    </button>
  );
}
