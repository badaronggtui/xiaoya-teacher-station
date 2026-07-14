import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { findUserByPhone, upsertUser } from '@/lib/store';
import { createSession } from '@/lib/auth';

/**
 * 手机号登录（OTP 第二步 / 验证）。
 * POST { phone, code }  →  校验验证码匹配且未过期 → 才允许 findUserByPhone / createSession。
 *
 * 安全约束（F-01 修复）：
 *  - 本路由默认受 PHONE_LOGIN_ENABLED 开关控制，未显式开启（='true'）时返回 403（生产默认关闭）。
 *  - 只有先经 /api/auth/phone/code 在服务端生成、存储、带过期的 OTP，
 *    且此处服务端校验「合法 + 单次有效 + 未过期」之后，才签发会话。
 *  - 不存在任何静态 / 可猜测 code 直接放行的代码路径。
 *  - OTP 在服务端内存存储（globalThis.__xyOtpStore），带过期时间，校验成功后立即失效（防重放）。
 *  - OTP 比对使用常量时间比较（crypto.timingSafeEqual），避免计时侧信道。
 *
 * 与 /code 共享同一内存 OTP 存储（见 globalThis.__xyOtpStore）。
 */

const otpStore = (globalThis.__xyOtpStore ||= new Map());

export async function POST(req) {
  // 环境变量门槛：未显式开启则禁用（生产默认关闭）
  if (process.env.PHONE_LOGIN_ENABLED !== 'true') {
    return NextResponse.json({ ok: false, error: 'phone login disabled' }, { status: 403 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: '请求体格式错误' }, { status: 400 });
  }

  const phone = (body.phone || '').trim();
  const code = (body.code || '').trim();

  if (!/^1\d{10}$/.test(phone)) {
    return NextResponse.json({ ok: false, error: '手机号格式不正确' }, { status: 400 });
  }
  if (!/^\d{6}$/.test(code)) {
    return NextResponse.json({ ok: false, error: '验证码格式不正确' }, { status: 400 });
  }

  const record = otpStore.get(phone);
  if (!record) {
    return NextResponse.json({ ok: false, error: '请先获取验证码' }, { status: 400 });
  }
  if (Date.now() > record.expiresAt) {
    otpStore.delete(phone); // 过期即清理
    return NextResponse.json({ ok: false, error: '验证码已过期' }, { status: 400 });
  }
  // 常量时间比较，避免 OTP 计时侧信道（F-01 加固）
  const expected = Buffer.from(record.code);
  const supplied = Buffer.from(code);
  const codeOk =
    expected.length === supplied.length && timingSafeEqual(expected, supplied);
  if (!codeOk) {
    return NextResponse.json({ ok: false, error: '验证码错误' }, { status: 400 });
  }

  // 验证通过：一次性消费，防止重放
  otpStore.delete(phone);

  let user = await findUserByPhone(phone);
  if (!user) {
    user = {
      id: 'u_' + phone,
      name: '老师',
      phone,
      school: '',
      avatar: '师',
      subjects: [],
      provider: 'phone',
      createdAt: '2026-07-14',
    };
    await upsertUser(user);
  }
  await createSession(user.id);
  return NextResponse.json({ ok: true, user: { id: user.id, name: user.name } });
}
