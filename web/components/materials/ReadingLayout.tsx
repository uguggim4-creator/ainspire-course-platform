import Link from 'next/link';
import type { ReactNode } from 'react';
import { readingFont } from './readingFont';
import { ReadingTracker } from './ReadingNav';
import { TextSize, ThemeSwitch } from './ReadingTools';
import styles from './materials.module.css';

export type DocNavItem = {
  id: string;
  badge?: string;
  chipLabel?: string;
  title: string;
  href: string;
  current?: boolean;
};

export type DocNavGroup = {
  label?: string;
  range?: string;
  accent?: boolean;
  foldWhenInactive?: boolean;
  items: DocNavItem[];
};

export type OutlineItem = {
  id: string;
  badge?: string;
  label: string;
  sub?: { id: string; label: string }[];
};

type Props = {
  back: { href: string; label: string };
  partTitle: string;
  groups: DocNavGroup[];
  outline: OutlineItem[];
  resumeLabel?: string;
  /** 4기 교안 모양 슬라이드(Deck) 화면: 양쪽 칸 없이 위쪽 줄에 돌아가기와 목차만 둔다 (2026-12-02). */
  slides?: boolean;
  children: ReactNode;
};

function OutlineLinks({ items }: { items: OutlineItem[] }) {
  return (
    <div className={styles.outlineList}>
      {items.map((item) =>
        item.sub && item.sub.length > 0 ? (
          <details key={item.id} className={styles.outlineFold} data-fold>
            <summary>
              <a href={`#${item.id}`} className={styles.outlineLink}>
                {item.badge && <span className={styles.outlineBadge}>{item.badge}</span>}
                <span className={styles.outlineText}>{item.label}</span>
              </a>
            </summary>
            <div className={styles.outlineSub}>
              {item.sub.map((sub) => (
                <a key={sub.id} href={`#${sub.id}`} className={styles.outlineSubLink}>
                  {sub.label}
                </a>
              ))}
            </div>
          </details>
        ) : (
          <a key={item.id} href={`#${item.id}`} className={styles.outlineLink}>
            {item.badge && <span className={styles.outlineBadge}>{item.badge}</span>}
            <span className={styles.outlineText}>{item.label}</span>
          </a>
        ),
      )}
    </div>
  );
}

function DocGroupList({ items }: { items: DocNavItem[] }) {
  return (
    <div className={styles.docList}>
      {items.map((item) => (
        <Link key={item.id} href={item.href} className={styles.docLink} aria-current={item.current ? 'page' : undefined}>
          {item.badge && <span className={styles.docBadge}>{item.badge}</span>}
          <span className={styles.docTitle}>{item.title}</span>
        </Link>
      ))}
    </div>
  );
}

/**
 * Editorial 3-column reading layout shared across 1강 교재, 1강 영상별 자료, and 2강·3강 교안:
 * - Left rail: part header + phase-grouped chapter/lesson list (e.g. AI 기획 01–04 / AI 연출 05–10)
 * - Center column: focused reading column
 * - Right rail: reading view switches (화이트/다크, 글자 크기) + live scroll-spy section outline
 */
export function ReadingLayout({ back, partTitle, groups, outline, resumeLabel, slides, children }: Props) {
  const docs = groups.flatMap((group) => group.items);
  const currentDoc = docs.find((item) => item.current);
  const docCount = docs.length;

  if (slides) {
    return (
      <div className={`${styles.deckPage} ${readingFont.variable}`}>
        <ReadingTracker resumeLabel={resumeLabel} />
        <div className={styles.deckTop}>
          <Link className={styles.deckBack} href={back.href}>{back.label}</Link>
          <span className={styles.deckWhere}>{partTitle}{currentDoc ? ` · ${[currentDoc.badge, currentDoc.title].filter(Boolean).join(' ')}` : ''}</span>
          <details className={styles.deckMenu} data-doc-menu>
            <summary>목차</summary>
            <div className={styles.deckMenuBody}>
              <div>
                <p className={styles.deckMenuHead}>{partTitle}</p>
                {groups.map((group, index) => (
                  <div key={group.label ?? index} className={styles.tocGroup}>
                    {group.label && <p className={styles.tocLabel}>{group.label}</p>}
                    <DocGroupList items={group.items} />
                  </div>
                ))}
              </div>
              {/* 이 교안의 챕터로 바로 넘어가기 (사용자 지시 2026-12-17 "교안 안에서 챕터별로 이동") */}
              {outline.length > 0 && (
                <nav aria-label={`${currentDoc?.title ?? '이 교안'} 챕터`} data-outline>
                  <p className={styles.deckMenuHead}>{currentDoc ? [currentDoc.badge, currentDoc.title].filter(Boolean).join(' ') : '이 교안'}</p>
                  <OutlineLinks items={outline} />
                </nav>
              )}
            </div>
          </details>
        </div>
        <article className={styles.deckArticle} data-read-article>
          {children}
        </article>
      </div>
    );
  }

  return (
    <div className={`${styles.read} ${readingFont.variable}`}>
      <ReadingTracker resumeLabel={resumeLabel} />

      <nav className={styles.toc} aria-label="자료 목록" data-doc-nav>
        <div className={styles.navLead}>
          <Link className={styles.back} href={back.href}>{back.label}</Link>
        </div>

        {/* Desktop left TOC: consistent part title + phase-separated chapter/round groups */}
        <div className={styles.tocDesktop}>
          <p className={styles.partHead}>{partTitle}</p>
          {groups.map((group, index) => {
            const hasCurrent = group.items.some((item) => item.current);
            if (group.foldWhenInactive) {
              return (
                <details key={group.label ?? index} className={`${styles.tocGroup} ${styles.others}`} open={hasCurrent}>
                  {group.label && <summary className={styles.tocLabel}>{group.label}</summary>}
                  <DocGroupList items={group.items} />
                </details>
              );
            }
            return (
              <div key={group.label ?? index} className={styles.tocGroup} data-phase={group.accent ? '' : undefined}>
                {group.label && (
                  <div className={styles.groupBar} data-active={hasCurrent ? '' : undefined}>
                    <span className={styles.groupTitle}>{group.label}</span>
                    {group.range && <span className={styles.groupRange}>{group.range}</span>}
                  </div>
                )}
                <DocGroupList items={group.items} />
              </div>
            );
          })}
        </div>

        {/* Phones: every chapter (or 회) in one fold-out list; the row of chips cut off after the fourth (2026-11-16). */}
        <details className={styles.docMenu} data-doc-menu>
          <summary className={styles.docMenuBtn}>
            <span className={styles.docMenuNow}>{currentDoc ? [currentDoc.badge, currentDoc.title].filter(Boolean).join(' ') : partTitle}</span>
            <span className={styles.docMenuCount}>{docCount}</span>
          </summary>
          <div className={styles.docMenuBody}>
            {groups.map((group, index) => (
              <div key={group.label ?? index} className={styles.tocGroup}>
                {group.label && <p className={styles.tocLabel}>{group.label}</p>}
                <DocGroupList items={group.items} />
              </div>
            ))}
          </div>
        </details>

        <div className={`${styles.progress} ${styles.mobileProgress}`} aria-hidden="true">
          <div data-read-progress />
        </div>
      </nav>

      <div className={styles.centerCol}>
        {/* Compact toolbar + collapsible outline shown when the right rail collapses (<= 980px) */}
        <div className={styles.inlineBar}>
          {outline.length > 0 ? (
            <details className={styles.mobileOutline} data-outline data-mobile-outline>
              <summary className={styles.mobileOutlineBtn}>목차 · {outline.length}</summary>
              <div className={styles.mobileOutlineBody}>
                <OutlineLinks items={outline} />
              </div>
            </details>
          ) : <span />}
          <div className={styles.toolGroup}>
            <ThemeSwitch />
            <TextSize />
          </div>
        </div>

        <article className={styles.article} data-read-article>
          {children}
        </article>
      </div>

      <aside className={styles.outline} aria-label="페이지 목차" data-outline>
        <div className={styles.toolStack}>
          <ThemeSwitch />
          <TextSize />
        </div>
        <div className={styles.progress} aria-hidden="true">
          <div data-read-progress />
        </div>
        {outline.length > 0 && (
          <div className={styles.outlineBlock}>
            <p className={styles.outlineHead}>목차</p>
            <OutlineLinks items={outline} />
          </div>
        )}
      </aside>
    </div>
  );
}
