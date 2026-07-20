import { NextResponse } from 'next/server';
import { getGradings, saveGrading } from '@/lib/store';
import { getSession } from '@/lib/auth';

// GET：当前教师的批改历史列表
export async function GET() {
  const u = await getSession();
  if (!u) return new NextResponse('Unauthorized', { status: 401 });
  const list = await getGradings(u.id);
  return NextResponse.json({ ok: true, list });
}

// POST：保存 / 更新一条批改记录（AI 批改结果落库）
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: '请求体格式错误' }, { status: 400 });
  }
  const u = await getSession();
  if (!u) return new NextResponse('Unauthorized', { status: 401 });

  const { subject, grade, title, studentName, questions, studentWork, score, maxScore, feedback, id } =
    body || {};
  if (!subject || !title) {
    return NextResponse.json({ ok: false, error: '缺少学科或课题' }, { status: 400 });
  }

  const saved = await saveGrading({
    id,
    userId: u.id,
    subject,
    grade: grade || '',
    title,
    studentName: studentName || '',
    questions: questions || [],
    studentWork: studentWork || '',
    score: Number(score) || 0,
    maxScore: Number(maxScore) || 100,
    feedback: feedback || '',
  });
  return NextResponse.json({ ok: true, id: saved.id });
}
