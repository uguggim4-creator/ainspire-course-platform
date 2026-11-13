import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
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
export function ReadingLayout({ back, partTitle, groups, outline, resumeLabel, children }: Props) {
  const inFoldedGroup = groups.find((group) => group.foldWhenInactive && group.items.some((item) => item.current));
  const chipGroups = inFoldedGroup ? [inFoldedGroup] : groups.filter((group) => !group.foldWhenInactive);
  const showPhaseTags = chipGroups.length > 1;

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

        {/* Mobile horizontal chip row */}
        <div className={styles.chipRow} data-chip-row>
          {chipGroups.map((group, index) => (
            <Fragment key={group.label ?? index}>
              {showPhaseTags && group.label && <span className={styles.phaseChipTag}>{group.label}</span>}
              {group.items.map((item) => (
                <Link key={item.id} href={item.href} className={styles.docChip} aria-current={item.current ? 'page' : undefined}>
                  {item.chipLabel ?? (item.badge ? `${item.badge} ${item.title}` : item.title)}
                </Link>
              ))}
            </Fragment>
          ))}
        </div>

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
