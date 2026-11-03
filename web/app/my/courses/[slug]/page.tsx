import { redirect } from 'next/navigation';
import { CLASSROOM_PATH, classPath } from '@/lib/catalog';

/** Old 강의실 address (/my/courses/<course>?lesson=<id>), kept for links already shared. */
export default async function OldClassroomPage({ searchParams }: { searchParams: Promise<{ lesson?: string }> }) {
  const { lesson } = await searchParams;
  redirect(lesson ? classPath(lesson) : CLASSROOM_PATH);
}
