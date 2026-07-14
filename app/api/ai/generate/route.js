import { NextResponse } from 'next/server';
import { aiGenerate } from '@/lib/ai';
import { getLessonPlan, getCourseware } from '@/lib/store';
import { getSession } from '@/lib/auth';

// 简易内存滑动窗口限速（单实例 / 自托管有效；Serverless 多实例请替换为
// @upstash/ratelimit 等集中式方案，对应 P2 项 F-10）。
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 20;
const rateBuckets = new Map();

function rateLimit(key) {
  const now = Date.now();
  const arr = (rateBuckets.get(key) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (arr.length >= RATE_MAX) {
    rateBuckets.set(key, arr);
    return false;
  }
  arr.push(now);
  rateBuckets.set(key, arr);
  return true;
}

function clientIp(req) {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  );
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: '请求体格式错误' }, { status: 400 });
  }
  const { action, context } = body || {};
  if (!action) {
    return NextResponse.json({ ok: false, error: '缺少 action' }, { status: 400 });
  }

  // F-05：仅登录教师可调用 AI 接口（失效访问控制 / 成本滥用防护）
  const u = await getSession();
  if (!u) return new NextResponse('Unauthorized', { status: 401 });

  // F-05（配额）：每用户 / IP 限速，防刷量
  const rlKey = (u && u.id) || clientIp(req);
  if (!rateLimit(rlKey)) {
    return NextResponse.json({ ok: false, error: '请求过于频繁，请稍后再试' }, { status: 429 });
  }

  // 用数据库里的真实内容补全上下文
  let ctx = context || {};
  if (ctx.kind === 'lesson' && ctx.id) {
    const p = await getLessonPlan(ctx.id);
    if (p) ctx = { ...ctx, title: p.title, subject: p.subject, grade: p.grade };
  } else if (ctx.kind === 'courseware' && ctx.id) {
    const c = await getCourseware(ctx.id);
    if (c) ctx = { ...ctx, title: c.title, subject: c.subject };
  }

  const result = await aiGenerate({ action, context: ctx });
  return NextResponse.json({ ok: true, ...result });
}
