import { NextResponse } from 'next/server';
import { addFeedback, editEnabled, editTargetOf, saveBookSection, saveGuide, setFeedbackDone } from '@/lib/edit';

/** Local guide editor (lib/edit.ts). 404 unless editing is on for this PC. */
export async function GET(request: Request) {
  if (!editEnabled()) return new NextResponse('Not found', { status: 404 });
  return NextResponse.json(editTargetOf(new URL(request.url).searchParams.get('path') ?? ''));
}

export async function POST(request: Request) {
  if (!editEnabled()) return new NextResponse('Not found', { status: 404 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.id !== 'string') return NextResponse.json({ ok: false, errors: ['잘못된 요청'] }, { status: 400 });

  switch (body.action) {
    case 'save':
      return NextResponse.json(saveGuide(body.id, { base: String(body.base), section: body.section || undefined, text: String(body.text ?? ''), force: body.force === true }));
    case 'saveBook':
      return NextResponse.json(saveBookSection(body.id, { base: String(body.base), section: String(body.section), values: body.values ?? {} }));
    case 'feedback':
      return NextResponse.json({ ok: addFeedback(body.id, String(body.anchor), String(body.text ?? '')) });
    case 'done':
      return NextResponse.json({ ok: setFeedbackDone(body.id, String(body.feedback), body.done === true) });
    default:
      return NextResponse.json({ ok: false, errors: ['잘못된 요청'] }, { status: 400 });
  }
}
