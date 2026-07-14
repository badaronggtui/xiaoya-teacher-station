import { NextResponse } from 'next/server';
import { randomInt } from 'crypto';

/**
 * 下发短信验证码（OTP 第一步）。
 * POST { phone }  →  服务端生成 6 位数字验证码，存入内存 Map。
 *
 * 安全设计：
 *  - PHONE_LOGIN_ENABLED !== 'true' 时，本路由与 /api/auth/phone（校验）一律返回 403（生产默认关闭）。
 *  - 同一手机号 60 秒内不可重复下发（限频，防轰炸）。
 *  - 验证码 5 分钟过期，一次性消费（在 /verify 中删除）。
 *  - 开发环境（NODE_ENV !== 'production'）在响应里一并返回 code 以便演示；
 *    生产环境绝不返回 code，仅通过 SMS 网关下发（此处为 stub）。
 *
 * ⚠️ 注意：内存 Map 仅为演示。生产应改用持久化 + 限频存储（如 Redis），
 *    否则多实例 / Serverless 下无法共享，且重启即丢失。
 */

// 跨模块（/code 与 /verify 路由）共享同一 OTP 存储，挂到 globalThis 以在 dev 热重载间保留。
const otpStore = (globalThis.__xyOtpStore ||= new Map());

const CODE_TTL_MS = 5 * 60 * 1000; // 5 分钟
const RESEND_INTERVAL_MS = 60 * 1000; // 60 秒限频
const CODE_LENGTH = 6;

function genCode() {
  // 6 位数字：100000 ~ 999999，使用密码学安全随机源
  return String(randomInt(10 ** (CODE_LENGTH - 1), 10 ** CODE_LENGTH));
}

export async function POST(req) {
  // 环境变量门槛：未显式开启则禁用（与微信登录门控策略一致）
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
  if (!/^1\d{10}$/.test(phone)) {
    return NextResponse.json({ ok: false, error: '手机号格式不正确' }, { status: 400 });
  }

  // 限频：60 秒内不可重复下发
  const existing = otpStore.get(phone);
  if (existing && Date.now() - existing.issuedAt < RESEND_INTERVAL_MS) {
    return NextResponse.json(
      { ok: false, error: '验证码发送过于频繁，请稍后再试' },
      { status: 429 },
    );
  }

  const code = genCode();
  otpStore.set(phone, { code, expiresAt: Date.now() + CODE_TTL_MS, issuedAt: Date.now() });

  // SMS 发送 stub
  if (process.env.NODE_ENV !== 'production') {
    // 开发环境：直接回传 code 便于演示走通流程
    return NextResponse.json({ ok: true, code, expiresIn: CODE_TTL_MS / 1000 });
  }

  // 生产环境：绝不回传 code
  if (process.env.SMS_ENABLED) {
    // ⚠️ 安全要求（F-01 / 需求 3）：开启手机登录【必须】接入真实短信网关，
    // 将 code 真正下发到用户手机。下方仅为 stub，不会真正发送短信——
    // 上线前须把 console.log 替换为真实短信网关调用，否则用户收不到验证码、登录不可用。
    console.warn(
      `[SMS stub] SMS_ENABLED=true 但仍是 stub，未真正下发验证码至 ${phone}；生产上线前必须接入真实短信网关`,
    );
    return NextResponse.json({ ok: true });
  }

  // 生产但未配置 SMS 通道：记录日志并返回不可用，不下发任何 code
  console.error(`[SMS stub] SMS_ENABLED 未设置，无法下发验证码至 ${phone}`);
  return NextResponse.json({ ok: false, error: 'sms channel not configured' }, { status: 503 });
}
