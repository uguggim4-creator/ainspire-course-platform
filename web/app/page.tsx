import { redirect } from 'next/navigation';

// No landing page: the first screen is the dashboard. Sign-up and payment live on Imweb.
export default function HomePage() {
  redirect('/my');
}
