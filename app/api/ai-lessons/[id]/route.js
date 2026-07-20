import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { deleteAiLesson } from '@/lib/store';

export const dynamic = 'force-dynamic';

// 删除一条 AI 备课记录
export async function DELETE(req, { params }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ ok: false, error: '未登录' }, { status: 401 });

  const id = params.id;
  if (!id) return NextResponse.json({ ok: false, error: '缺少 id' }, { status: 400 });

  await deleteAiLesson(id, user.id);
  return NextResponse.json({ ok: true });
}
