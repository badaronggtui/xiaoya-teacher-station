import { NextResponse } from 'next/server';
import { ensureDemoUser, createSession } from '@/lib/auth';

/**
 * 模拟微信扫码登录（仅供本地开发联调，禁止用于生产）。
 *
 * 安全约束（F-02 修复）：
 *  - 生产环境（NODE_ENV === 'production'）一律返回 403，强制走真实微信 OAuth
 *    （/api/auth/wechat/start → /callback），杜绝用模拟登录绕过真实鉴权。
 *  - 开发环境（NODE_ENV !== 'production'）保留此 mock 便于本地测试；
 *    该路由在生产构建中不可达，不会出现在生产可用路径里。
 *
 * 真实微信 OAuth 流程（生产唯一可用路径）：
 *   1) 前端跳 https://open.weixin.qq.com/connect/qrconnect（state 由 CSPRNG 生成，防 CSRF）
 *   2) 微信回调 /api/auth/wechat/callback，校验 state 一致后 code 换 access_token + openid
 *   3) 用 openid 查/建用户并 createSession
 */
export async function POST() {
  // F-02 修复：生产构建中彻底禁用模拟登录，任何情况下都必须走真实微信 OAuth。
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ ok: false, error: 'mock disabled in production' }, { status: 403 });
  }
  const user = await ensureDemoUser();
  await createSession(user.id);
  return NextResponse.json({ ok: true, user: { id: user.id, name: user.name } });
}
