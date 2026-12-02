'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/**
 * 질문 창을 보일 화면만 고른다 (2026-12-02 사용자 결정): 홈, 강의실, 강의 자료 목록.
 * 교재·교안을 읽는 화면에서는 슬라이드 넘기기와 겹쳐서 띄우지 않는다.
 * 창은 /my 틀(layout)에 한 번만 두므로 탭을 옮겨도 열린 채로 유지된다.
 */
export function ChatGate({ classroomPath, libraryPath, librarySlugs, children }: { classroomPath: string; libraryPath: string; librarySlugs: string[]; children: ReactNode }) {
  const path = usePathname() ?? '';
  // 강의 자료 목록과, 왼쪽 메뉴에서 강의 하나를 고른 목록(/my/library/<강의 slug>)
  const isList = path === libraryPath || librarySlugs.some((slug) => path === `${libraryPath}/${slug}`);
  const show = path === '/my' || path === classroomPath || path.startsWith(`${classroomPath}/`) || isList;
  return show ? <>{children}</> : null;
}
