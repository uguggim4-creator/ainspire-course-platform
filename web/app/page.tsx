import { redirect } from 'next/navigation';
import { CLASSROOM_PATH } from '@/lib/catalog';

// No landing page: the site is the 5기 classroom. Sign-up and payment live on Imweb.
export default function HomePage() {
  redirect(CLASSROOM_PATH);
}
