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
        <p>아임웹(ainspire.co.kr)에 가입한 휴대폰 번호나 이메일로 로그인합니다.</p>
        <LoginForm next={next ?? '/my'} />
        {isMockMode() && (
          <div className="demo-box">
            <strong>개발용 데모 로그인</strong> — 본인 확인 없이 합성 회원으로 들어갑니다. 운영에서는 인증번호 확인을 거쳐야 합니다.
            <ul>
              {DEMO_ACCOUNTS.map((account) => (
                <li key={account.identifier}><code>{account.identifier}</code> · {account.note}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
