'use client';

import { useActionState, useState } from 'react';
import { addFeedbackComment, removeFeedback, type FormState } from '@/app/my/feedback/actions';
import type { Comment, Post } from '@/lib/feedback';
import { formatTime, watchUrl } from '@/lib/feedback-video';
import { FeedbackPlayer, TimeChip, usePlayer } from './Player';
import styles from './feedback.module.css';

type Me = { userId: string; staff: boolean };

const when = (iso: string) => new Date(iso).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });

function Remove({ kind, id, postId }: { kind: 'post' | 'comment'; id: number; postId: number }) {
  return (
    <form action={removeFeedback} onSubmit={(e) => { if (!confirm(kind === 'post' ? '이 글을 지울까요?' : '이 댓글을 지울까요?')) e.preventDefault(); }}>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="post_id" value={postId} />
      <button type="submit" className={styles.link}>지우기</button>
    </form>
  );
}

function CommentItem({ comment, me, inAsk }: { comment: Comment; me: Me; inAsk?: boolean }) {
  return (
    <li className={styles.comment} data-staff={comment.is_staff ? '' : undefined}>
      <div className={styles.commentHead}>
        <strong>{comment.author_name}</strong>
        {comment.is_staff && <span className={styles.staff}>강사</span>}
        {comment.seconds !== null && !inAsk && <TimeChip seconds={comment.seconds} />}
        <span className={styles.meta}>{when(comment.created_at)}</span>
        {(me.staff || comment.user_id === me.userId) && <Remove kind="comment" id={comment.id} postId={comment.post_id} />}
      </div>
      <p>{comment.body}</p>
    </li>
  );
}

/** 댓글 쓰기. fixed가 있으면 그 시점의 댓글, 없으면 "지금 시점" 버튼으로 시점을 붙일 수 있다. */
function CommentForm({ postId, fixed, placeholder }: { postId: number; fixed?: number; placeholder: string }) {
  const [time, setTime] = useState('');
  const [body, setBody] = useState('');
  const [state, action, pending] = useActionState(async (prev: FormState, form: FormData) => {
    const result = await addFeedbackComment(prev, form);
    if (!result?.error) { setBody(''); setTime(''); }
    return result;
  }, undefined);
  const player = usePlayer();
  return (
    <form action={action} className={styles.commentForm}>
      <input type="hidden" name="post_id" value={postId} />
      {fixed !== undefined ? <input type="hidden" name="seconds" value={formatTime(fixed)} /> : (
        <span className={styles.timePick}>
          <input name="seconds" value={time} onChange={(e) => setTime(e.target.value)} placeholder="시점" aria-label="시점 (선택)" className={styles.time} />
          <button type="button" className={styles.textBtn} onClick={async () => { const now = await player.current(); if (now !== null) setTime(formatTime(now)); }}>지금</button>
        </span>
      )}
      <textarea name="body" value={body} onChange={(e) => setBody(e.target.value)} rows={1} placeholder={placeholder} maxLength={500} required />
      <button type="submit" className={styles.send} disabled={pending || !body.trim()}>{pending ? '다는 중' : '달기'}</button>
      {state?.error && <p className={styles.error} role="alert">{state.error}</p>}
    </form>
  );
}

export function FeedbackDetail({ post, comments, me }: { post: Post; comments: Comment[]; me: Me }) {
  const video = { provider: post.provider, id: post.video_id, ...(post.video_hash ? { hash: post.video_hash } : {}) };
  const askTimes = new Set(post.asks.map((ask) => ask.t));
  const loose = comments.filter((comment) => comment.seconds !== null && !askTimes.has(comment.seconds)).sort((a, b) => (a.seconds ?? 0) - (b.seconds ?? 0));
  const general = comments.filter((comment) => comment.seconds === null);

  return (
    <FeedbackPlayer video={video} title={post.title}>
      <header className={styles.postHead}>
        <h1>{post.title}</h1>
        <div className={styles.meta}>
          {post.author_name} · {when(post.created_at)} · <a href={watchUrl(video)} target="_blank" rel="noopener noreferrer">{post.provider === 'youtube' ? '유튜브' : 'Vimeo'}에서 보기</a>
        </div>
        {(me.staff || post.user_id === me.userId) && <Remove kind="post" id={post.id} postId={post.id} />}
      </header>

      {post.asks.length > 0 && (
        <section className={styles.section}>
          <h2>봐 줬으면 하는 시점</h2>
          <ol className={styles.askList}>
            {post.asks.map((ask) => (
              <li key={`${ask.t}-${ask.q}`} className={styles.ask}>
                <div className={styles.askHead}><TimeChip seconds={ask.t} /><span>{ask.q}</span></div>
                <ul className={styles.comments}>
                  {comments.filter((comment) => comment.seconds === ask.t).map((comment) => <CommentItem key={comment.id} comment={comment} me={me} inAsk />)}
                </ul>
                <CommentForm postId={post.id} fixed={ask.t} placeholder={`${formatTime(ask.t)}에 대한 피드백`} />
              </li>
            ))}
          </ol>
        </section>
      )}

      {loose.length > 0 && (
        <section className={styles.section}>
          <h2>그 밖의 시점</h2>
          <ul className={styles.comments}>{loose.map((comment) => <CommentItem key={comment.id} comment={comment} me={me} />)}</ul>
        </section>
      )}

      <section className={styles.section}>
        <h2>전체 의견</h2>
        {post.note && <p className={styles.note}>{post.note}</p>}
        <ul className={styles.comments}>{general.map((comment) => <CommentItem key={comment.id} comment={comment} me={me} />)}</ul>
        <CommentForm postId={post.id} placeholder="전체 의견" />
      </section>
    </FeedbackPlayer>
  );
}
