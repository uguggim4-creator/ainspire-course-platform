import { redirect } from 'next/navigation';
import { CLASSROOM_PATH } from '@/lib/catalog';

export default function MyPage() {
  redirect(CLASSROOM_PATH);
}
