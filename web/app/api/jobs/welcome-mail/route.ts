import { sendWelcomeMails } from '@/lib/welcome-mail';

/**
 * 5기 결제자 안내 메일, Vercel 예약 실행(vercel.json schedules "welcome-mail", 10분마다)이 부른다.
 * 공개 주소라서 CRON_SECRET 이 맞을 때만 돈다. 결과는 숫자만 남긴다.
 */
export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Unauthorized', { status: 401 });
  }
  try {
    const run = await sendWelcomeMails();
    console.log(JSON.stringify({ scope: 'welcome_mail', ...run }));
    return Response.json(run);
  } catch (error) {
    console.error(JSON.stringify({ scope: 'welcome_mail', event: 'failed', error: String(error) }));
    return new Response('failed', { status: 500 });
  }
}
