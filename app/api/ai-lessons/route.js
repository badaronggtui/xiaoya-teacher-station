import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getAiLessons, saveAiLesson } from '@/lib/store';

export const dynamic = 'force-dynamic';

// 获取当前用户的 AI 备课记录列表
export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ ok: false, error: '未登录' }, { status: 401 });
  const list = await getAiLessons(user.id);
  return NextResponse.json({ ok: true, list });
}

// 保存 / 更新一条 AI 备课记录
export async function POST(req) {
  const user = await getSession();
  if (!user) return NextResponse.json({ ok: false, error: '未登录' }, { status: 401 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: '请求格式错误' }, { status: 400 });
  }

  const { subject, grade, title, lessonPlan, pptOutline } = body || {};
  if (!subject || !grade || !title || !lessonPlan) {
    return NextResponse.json({ ok: false, error: '缺少必要字段' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const id = body.id || `ail_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const rec = {
    id,
    userId: user.id,
    subject,
    grade,
    title: title.trim(),
    lessonPlan,
    pptOutline: pptOutline || null,
    createdAt: body.createdAt || now,
    updatedAt: now,
  };

  await saveAiLesson(rec);
  return NextResponse.json({ ok: true, id });
}
