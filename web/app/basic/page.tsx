import type { Metadata } from 'next';
import Link from 'next/link';
import { basicPath, course } from '@/lib/catalog';
import styles from '@/components/dashboard/dashboard.module.css';

export const metadata: Metadata = { title: '기본 영상 편집', robots: { index: false } };

// The course in four stages: what each stage leaves the learner able to do.
const STAGES = [
  { name: '1단계 · 편집 기술', goal: '15초 세로 쇼츠를 처음부터 Export까지 혼자 만들어요.', ids: ['b1', 'b2', 'b3'] },
  { name: '2단계 · 좋은 편집', goal: 'Hook, 컷 길이, 박자, 순서, 빼기 기준으로 내 영상을 고쳐요.', ids: ['b4'] },
  { name: '3단계 · 화면 디자인', goal: '핸드폰에서 잘 읽히는 글자 위치·크기·글꼴을 정해요.', ids: ['b5'] },
  { name: '4단계 · AI', goal: '자막, 목소리, 음악 길이, 세로 변환을 AI로 줄여요.', ids: ['b6'] },
  { name: '부록', goal: '단축키, 메뉴 경로, 용어 한 장.', ids: ['bc'] },
];

/** Public table of contents for 영상 기본편 (see app/basic/[lessonId]). */
export default function BasicIndexPage() {
  return (
    <div className={styles.dash} style={{ padding: '16px', maxWidth: 880, margin: '0 auto' }}>
      {/* Members land here from /basic links by mistake: say what this is and give a way out (user report 2026-11-03). */}
      <nav className={styles.span2} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '4px 4px 0', fontSize: 14 }}>
        <span className={styles.muted}>AInspire 5기 · 공개 교안</span>
        <Link href="/my" style={{ padding: '6px 14px', borderRadius: 999, border: '1px solid var(--line)' }}>내 강의실 →</Link>
      </nav>
      <section className={`${styles.card} ${styles.span2}`}>
        <h1 className={styles.title}>2강 기본 영상 편집</h1>
        <p className={styles.muted}>Premiere Pro로 15초 세로 쇼츠 만들기. 4단계, 6회.</p>
        <figure style={{ margin: '14px 0 0' }}>
          <video src="/basic/files/basic/v4-after.mp4#t=0.5" controls playsInline preload="metadata"
            style={{ display: 'block', width: 'auto', maxWidth: '100%', maxHeight: '60vh', borderRadius: 12 }} aria-label="완성 예시 영상" />
          <figcaption className={styles.muted} style={{ marginTop: 6, fontSize: 13 }}>완성 예시: 4회에서 만드는 B편(13.7초, 소리 있음)</figcaption>
        </figure>
      </section>
      {STAGES.map((stage) => (
        <section key={stage.name} className={`${styles.card} ${styles.span2}`}>
          <h2 className={styles.title} style={{ fontSize: 17 }}>{stage.name}</h2>
          <p className={styles.muted}>{stage.goal}</p>
          <ul style={{ margin: '10px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
            {stage.ids.map((id) => {
              const lesson = course.lessons.find((item) => item.id === id);
              return lesson && (
                <li key={id}>
                  <Link href={basicPath(id)} style={{ display: 'block', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--line)' }}>
                    <strong>{lesson.title}</strong>
                    <span className={styles.muted} style={{ display: 'block', fontSize: 13 }}>{lesson.question}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
