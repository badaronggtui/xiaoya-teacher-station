import { NextResponse } from 'next/server';
import { wechatConfigured } from '@/lib/wechat';

// 登录页前端用它来判断走"真实微信扫码"还是"模拟登录"
export async function GET() {
  return NextResponse.json({ enabled: wechatConfigured() });
}
