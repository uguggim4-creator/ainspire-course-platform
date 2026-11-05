import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { editEnabled } from '@/lib/edit-enabled';

export const metadata: Metadata = { title: 'EDIT', robots: { index: false } };
export const dynamic = 'force-dynamic';

/**
 * The way into EDIT on this PC, with no screen of its own (user request 2026-11-05):
 * components/edit/ScreenNotes.tsx turns EDIT on for the tab and goes to the real site.
 */
export default function EditEntryPage() {
  if (!editEnabled()) notFound();
  return null;
}
