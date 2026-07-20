import { NextResponse } from 'next/server';
import { aiGenerate, parseJSON } from '@/lib/ai';
import { getSession } from '@/lib/auth';

// AI 智能批改：接收题目+标准答案+学生作答，返回豆包逐题批改的结构化 JSON。
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: '请求体格式错误' }, { status: 400 });
  }
  const { subject, grade, title, studentName, questions, studentWork } = body || {};
  if (!subject || !title || !Array.isArray(questions) || questions.length === 0) {
    return NextResponse.json({ ok: false, error: '缺少学科 / 课题或题目' }, { status: 400 });
  }
  if (!Array.isArray(studentWork) && typeof studentWork !== 'string') {
    return NextResponse.json({ ok: false, error: '学生作答不能为空' }, { status: 400 });
  }

  const u = await getSession();
  if (!u) return new NextResponse('Unauthorized', { status: 401 });

  const result = await aiGenerate({
    action: 'grade-homework',
    context: {
      subject,
      grade: grade || '',
      title,
      studentName: studentName || '',
      questions,
      studentWork: typeof studentWork === 'string' ? studentWork : studentWork.join('\n'),
    },
  });
  const parsed = parseJSON(result.text);
  return NextResponse.json({
    ok: true,
    data: parsed,
    raw: result.text,
    degraded: result.degraded,
  });
}
