'use client';

import { useActionState, useMemo, useState } from 'react';
import { createFeedback } from '@/app/my/feedback/actions';
import { formatTime, parseVideo } from '@/lib/feedback-video';
import { FeedbackPlayer, usePlayer } from './Player';
import styles from './feedback.module.css';

type Row = { key: number; t: string; q: string };

/** 시점 한 줄: 시각, "지금" 버튼(영상의 지금 시점을 넣는다), 볼 내용. */
function AskRow({ row, onChange, onRemove }: { row: Row; onChange: (row: Row) => void; onRemove: () => void }) {
  const player = usePlayer();
  return (
    <li className={styles.askRow}>
      <input name="ask_t" value={row.t} onChange={(e) => onChange({ ...row, t: e.target.value })} placeholder="0:12" aria-label="시점" className={styles.time} inputMode="numeric" />
      <button type="button" className={styles.ghost} onClick={async () => { const now = await player.current(); if (now !== null) onChange({ ...row, t: formatTime(now) }); }}>지금</button>
      <input name="ask_q" value={row.q} onChange={(e) => onChange({ ...row, q: e.target.value })} placeholder="이 컷이 너무 빨리 넘어가나요?" aria-label="볼 내용" maxLength={200} />
      <button type="button" className={styles.ghost} onClick={onRemove} aria-label="이 시점 빼기">빼기</button>
    </li>
  );
}

export function NewFeedbackForm() {
  const [state, action, pending] = useActionState(createFeedback, undefined);
  const [url, setUrl] = useState('');
  const video = useMemo(() => parseVideo(url), [url]);
  const [rows, setRows] = useState<Row[]>([{ key: 1, t: '', q: '' }]);
  const [seq, setSeq] = useState(2);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');

  const asks = (
    <fieldset className={styles.field}>
      <legend>봐 줬으면 하는 시점</legend>
      <ol className={styles.asks}>
        {rows.map((row) => (
          <AskRow key={row.key} row={row}
            onChange={(next) => setRows((all) => all.map((item) => (item.key === row.key ? next : item)))}
            onRemove={() => setRows((all) => (all.length > 1 ? all.filter((item) => item.key !== row.key) : [{ key: row.key, t: '', q: '' }]))} />
        ))}
      </ol>
      {rows.length < 10 && <button type="button" className={styles.ghost} onClick={() => { setRows((all) => [...all, { key: seq, t: '', q: '' }]); setSeq((n) => n + 1); }}>+ 시점 더하기</button>}
    </fieldset>
  );

  return (
    <form action={action} className={styles.form}>
      <label className={styles.field}>
        <span>영상 링크</span>
        <input name="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://youtu.be/..." required inputMode="url" />
        <small className={styles.hint}>유튜브 · Vimeo · 유튜브는 일부 공개로 올린 링크</small>
        {url && !video && <small className={styles.error}>유튜브나 Vimeo 링크가 아닙니다.</small>}
      </label>
      {video ? <FeedbackPlayer video={video} title="미리 보기">{asks}</FeedbackPlayer> : asks}
      <label className={styles.field}>
        <span>제목</span>
        <input name="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="30초 광고 1차 편집" required maxLength={60} />
      </label>
      <label className={styles.field}>
        <span>전체 질문 (선택)</span>
        <textarea name="note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="전체 리듬이 괜찮은지 봐 주세요" maxLength={300} />
      </label>
      {state?.error && <p className={styles.error} role="alert">{state.error}</p>}
      <div className={styles.actions}>
        <button type="submit" className={styles.primary} disabled={pending}>{pending ? '올리는 중' : '올리기'}</button>
      </div>
    </form>
  );
}
