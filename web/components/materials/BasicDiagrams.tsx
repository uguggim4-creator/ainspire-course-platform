import styles from './diagrams.module.css';

/**
 * 2강 영상 기본편 diagrams (영상기본편/이미지_계획.md, kind D). Same rules as
 * Diagrams.tsx: dark theme, words in HTML so they follow the text-size setting.
 */
export function BasicDiagram({ id }: { id: string }) {
  switch (id) {
    default: return <div className={styles.box}><p className={styles.legend}>{id}</p></div>;
  }
}
