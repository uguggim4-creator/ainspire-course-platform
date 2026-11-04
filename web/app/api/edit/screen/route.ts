import { NextResponse } from 'next/server';
import { addScreenNote, editEnabled, screenNotesOf, setScreenNoteDone } from '@/lib/edit';

/** Notes left on a page at phone size (lib/edit.ts). 404 unless editing is on for this PC. */
export async function GET(request: Request) {
  if (!editEnabled()) return new NextResponse('Not found', { status: 404 });
  return NextResponse.json(screenNotesOf(new URL(request.url).searchParams.get('path') ?? ''));
}

export async function POST(request: Request) {
  if (!editEnabled()) return new NextResponse('Not found', { status: 404 });
  const body = await request.json().catch(() => null);
  if (body?.action === 'done') return NextResponse.json({ ok: setScreenNoteDone(String(body.id), body.done === true) });

  const text = String(body?.text ?? '').trim();
  if (body?.action !== 'add' || !text || !String(body.path ?? '').startsWith('/')) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  addScreenNote({ path: String(body.path), selector: String(body.selector ?? ''), quote: String(body.quote ?? '').slice(0, 80), width: Number(body.width) || 0, text });
  return NextResponse.json({ ok: true });
}
