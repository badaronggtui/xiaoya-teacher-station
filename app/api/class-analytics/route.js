import { NextResponse } from 'next/server';
import { aiGenerate, parseJSON } from '@/lib/ai';
import { getSession } from '@/lib/auth';

// AI 班级学情分析：接收多次批改记录汇总，返回豆包生成的班级学情 JSON。
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: '请求体格式错误' }, { status: 400 });
  }
  const { records } = body || {};
  if (!Array.isArray(records) || records.length === 0) {
    return NextResponse.json({ ok: false, error: '缺少批改记录' }, { status: 400 });
  }

  const u = await getSession();
  if (!u) return new NextResponse('Unauthorized', { status: 401 });

  const result = await aiGenerate({ action: 'class-analytics', context: { records } });
  const parsed = parseJSON(result.text);
  return NextResponse.json({
    ok: true,
    data: parsed,
    raw: result.text,
    degraded: result.degraded,
  });
}
