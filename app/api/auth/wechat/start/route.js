import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { randomBytes } from 'crypto';
import { wechatConfigured, buildAuthorizeUrl } from '@/lib/wechat';

// 1) 生成 state 防 CSRF（CSPRNG），写入 httpOnly cookie
// 2) 302 跳转到微信扫码页（绝对 URL）
export async function GET(req) {
  if (!wechatConfigured()) {
    return NextResponse.redirect(new URL('/login?error=wechat_not_configured', req.nextUrl.origin));
  }
  const state = randomBytes(16).toString('hex');
  cookies().set('xy_wx_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
  });
  return NextResponse.redirect(buildAuthorizeUrl(state));
}
