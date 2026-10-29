import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { DEMO_ACCOUNTS, isMockMode } from '@/lib/members';
import { getSession } from '@/lib/session';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: '로그인' };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next } = await searchParams;
  if (await getSession()) redirect('/my');
  return (
    <section className="wrap">
      <div className="auth">
        <h1>로그인</h1>
        <p>아임웹(ainspire.co.kr)에 가입한 휴대폰 번호로 인증번호를 받아 로그인합니다. 한 번 로그인하면 이 기기에서 계속 유지됩니다.</p>
        <LoginForm next={next ?? '/my'} />
        {isMockMode() && (
          <div className="demo-box">
            <strong>개발용 데모</strong> — 합성 회원 번호입니다. 문자 대신 인증번호가 화면에 표시됩니다.
            <ul>
              {DEMO_ACCOUNTS.map((account) => (
                <li key={account.phone}><code>{account.phone}</code> · {account.note}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
