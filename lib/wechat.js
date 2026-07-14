// 微信开放平台「网站应用」扫码登录（OAuth2）
// 文档：https://developers.weixin.qq.com/doc/oplatform/Website_App/WeChat_Login/Wechat_Login.html
// 三个变量需在 .env.local 配置，缺失时视为"未接入"，登录页回退到模拟登录。
const APPID = process.env.WECHAT_APPID;
const SECRET = process.env.WECHAT_SECRET;
const REDIRECT_URI = process.env.WECHAT_REDIRECT_URI; // 须与微信后台登记的回调域名+路径完全一致

export function wechatConfigured() {
  return !!(APPID && SECRET && REDIRECT_URI);
}

export function buildAuthorizeUrl(state) {
  const params = new URLSearchParams({
    appid: APPID,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: 'snsapi_login',
    state,
  });
  return `https://open.weixin.qq.com/connect/qrconnect?${params.toString()}#wechat_redirect`;
}

// code → access_token + openid
export async function exchangeAccessToken(code) {
  const url = `https://api.weixin.qq.com/sns/oauth2/access_token?appid=${APPID}&secret=${SECRET}&code=${code}&grant_type=authorization_code`;
  const res = await fetch(url, { cache: 'no-store' });
  return res.json();
}

// access_token + openid → 用户信息（昵称、头像）
export async function getWechatUserInfo(accessToken, openid) {
  const url = `https://api.weixin.qq.com/sns/userinfo?access_token=${accessToken}&openid=${openid}&lang=zh_CN`;
  const res = await fetch(url, { cache: 'no-store' });
  return res.json();
}
