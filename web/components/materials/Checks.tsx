'use client';

import { useEffect, useState } from 'react';
import styles from './materials.module.css';

type Props = { storageKey: string; items: string[] };

/** 확인할 것: checkboxes remembered on this device only (a convenience, not progress tracking). */
export function Checks({ storageKey, items }: Props) {
  const [done, setDone] = useState<boolean[]>(() => items.map(() => false));

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
      if (Array.isArray(saved)) setDone(items.map((_, index) => saved[index] === true));
    } catch { /* storage blocked or bad value: start unchecked */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- items come from the server and do not change
  }, [storageKey]);

  const toggle = (index: number) => setDone((current) => {
    const next = current.map((value, at) => (at === index ? !value : value));
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* not saved */ }
    return next;
  });

  return (
    <div className={styles.checks}>
      {items.map((item, index) => (
        <label key={index}>
          <input type="checkbox" checked={done[index] ?? false} onChange={() => toggle(index)} />
          <span>{item}</span>
        </label>
      ))}
    </div>
  );
}
