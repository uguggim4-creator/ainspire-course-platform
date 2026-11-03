import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { DEMO_ACCOUNTS, isMockMode } from '@/lib/members';
import { getSession } from '@/lib/session';
import { BrandSymbol, BrandWord } from '@/components/frame/BrandLogo';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: '로그인' };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next } = await searchParams;
  if (await getSession()) redirect('/my');
  return (
    <main className="auth-page">
      <div className="logo"><BrandSymbol size={34} /><BrandWord height={22} /><small>CLASS / 05</small></div>
      <div className="auth">
        <LoginForm next={next ?? '/my'} />
      </div>
      {isMockMode() && (
        <div className="demo-note">
          <strong>개발용 데모</strong> 문자 대신 인증번호가 화면에 표시됩니다.
          <ul>
            {DEMO_ACCOUNTS.map((account) => (
              <li key={account.phone}><code>{account.phone}</code> {account.note}</li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
