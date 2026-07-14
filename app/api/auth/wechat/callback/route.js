import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { exchangeAccessToken, getWechatUserInfo } from '@/lib/wechat';
import { findUserByOpenid } from '@/lib/store';
import { upsertUser, createSession } from '@/lib/auth';

const toLogin = (req, error) =>
  NextResponse.redirect(new URL(`/login?error=${error}`, req.nextUrl.origin));
const toHome = (req) => NextResponse.redirect(new URL('/home', req.nextUrl.origin));

// 微信扫码授权后回跳此处：校验 state → 换 token → 拿用户信息 → 建/查用户 → 登录
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const savedState = cookies().get('xy_wx_state')?.value;
  cookies().delete('xy_wx_state');

  if (!code || !state || state !== savedState) {
    return toLogin(req, 'wechat_state');
  }

  const tokenRes = await exchangeAccessToken(code);
  if (tokenRes.errcode) {
    return toLogin(req, `wechat_${tokenRes.errcode}`);
  }
  const { access_token, openid } = tokenRes;

  const info = await getWechatUserInfo(access_token, openid);

  let user = await findUserByOpenid(openid);
  if (!user) {
    user = {
      id: 'u_wx_' + openid,
      name: info.nickname || '老师',
      phone: '',
      school: '',
      avatar: (info.nickname || '师')[0],
      subjects: [],
      provider: 'wechat',
      openid,
      avatarUrl: info.headimgurl || '',
      createdAt: '2026-07-14',
    };
    await upsertUser(user);
  }

  await createSession(user.id);
  return toHome(req);
}
