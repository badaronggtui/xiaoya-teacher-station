import { cookies } from 'next/headers';
import { randomBytes } from 'crypto';
import { prisma } from './db';
import { findUserById, findUserByPhone, upsertUser } from './store';

// 再导出 store 的写操作，供微信回调等路由直接 import（F-02 域：wechat/callback 用到）
export { upsertUser };

const SESSION_COOKIE = 'xy_session';

/**
 * 读取当前会话用户（供 Server Component 守卫用，只读 cookie，安全）。
 * 会话记录存于数据库 Session 表，按 token 反查 userId。
 */
export async function getSession() {
  const c = cookies().get(SESSION_COOKIE);
  if (!c) return null;
  const s = await prisma.session.findUnique({ where: { token: c.value } });
  if (!s) return null;
  return findUserById(s.userId);
}

/**
 * 创建会话（只能在 Route Handler / Server Action 中调用，因为要写 cookie）。
 * 写入 DB 而非内存，重启服务不丢登录态。
 */
export async function createSession(userId) {
  const token = randomBytes(32).toString('base64url');
  await prisma.session.create({
    data: { token, userId, createdAt: new Date().toISOString() },
  });
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  return token;
}

export async function destroySession() {
  const c = cookies().get(SESSION_COOKIE);
  if (c) {
    await prisma.session.deleteMany({ where: { token: c.value } });
  }
  cookies().delete(SESSION_COOKIE);
}

/**
 * 获取或创建演示用户（模拟微信登录用）。
 * 真实接入时：把这里换成微信 OAuth 回调里拿到的 openid 去查/建用户。
 */
export async function ensureDemoUser() {
  let user = await findUserByPhone('13800000000');
  if (!user) {
    user = {
      id: 'u_demo_wang',
      name: '王老师',
      phone: '13800000000',
      school: '阿鲁科尔沁旗扎嘎斯台第二小学',
      avatar: '王',
      subjects: ['math', 'chinese', 'science'],
      provider: 'mock-wechat',
      createdAt: '2026-07-14',
    };
    await upsertUser(user);
  }
  return user;
}
