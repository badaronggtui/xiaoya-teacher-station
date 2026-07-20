import { NextResponse } from 'next/server';
import { deleteGrading } from '@/lib/store';
import { getSession } from '@/lib/auth';

// DELETE：删除一条批改记录（仅本人）
export async function DELETE(_req, { params }) {
  const u = await getSession();
  if (!u) return new NextResponse('Unauthorized', { status: 401 });
  await deleteGrading(params.id, u.id);
  return NextResponse.json({ ok: true });
}
