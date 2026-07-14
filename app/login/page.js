'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

// 6 格分格验证码输入：自动前进、退格回退、整段粘贴
function CodeInput({ code, setCode, length = 6, disabled = false }) {
  const refs = useRef([]);

  function handleChange(i, val) {
    const v = val.replace(/\D/g, '');
    if (!v) {
      const next = code.split('');
      next[i] = '';
      setCode(next.join(''));
      return;
    }
    const char = v[v.length - 1]; // 只取最后一个字符，支持覆盖已填格
    const next = code.split('');
    next[i] = char;
    setCode(next.join(''));
    if (i < length - 1) refs.current[i + 1]?.focus();
  }

  function handleKeyDown(i, e) {
    if (e.key === 'Backspace' && !code[i] && i > 0) {
      refs.current[i - 1]?.focus();
    }
  }

  function handlePaste(e) {
    const text = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, length);
    if (text) {
      setCode(text);
      const focusIdx = Math.min(text.length, length - 1);
      refs.current[focusIdx]?.focus();
      e.preventDefault();
    }
  }

  return (
    <div className="flex gap-2 justify-between">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          value={code[i] || ''}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          inputMode="numeric"
          maxLength={1}
          disabled={disabled}
          className="w-11 h-12 rounded-xl border border-line text-center text-xl font-semibold text-ink outline-none focus:border-story disabled:opacity-60"
        />
      ))}
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState(1); // 1 = 输手机号，2 = 输验证码
  const [countdown, setCountdown] = useState(0); // 获取验证码后 60s 倒计时
  const [demoCode, setDemoCode] = useState(''); // [DEV ONLY] 仅 dev 环境的 /code 响应带 code 字段，prod 不会返回
  const [msg, setMsg] = useState('');
  const [wxEnabled, setWxEnabled] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    fetch('/api/auth/wechat/config')
      .then((r) => r.json())
      .then((d) => setWxEnabled(!!d.enabled))
      .catch(() => setWxEnabled(false));
  }, []);

  // 组件卸载时清理倒计时定时器
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  function startCountdown() {
    if (timerRef.current) clearInterval(timerRef.current);
    setCountdown(60);
    timerRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  }

  // 已接入真实微信：跳后端去微信扫码；否则走模拟登录
  function wechatLogin() {
    if (wxEnabled) {
      window.location.href = '/api/auth/wechat/start';
    } else {
      mockWechat();
    }
  }

  async function mockWechat() {
    setLoading(true);
    setMsg('');
    const res = await fetch('/api/auth/mock-wechat', { method: 'POST' });
    const data = await res.json();
    setLoading(false);
    if (data.ok) router.push('/home');
    else setMsg('登录失败，请重试');
  }

  // 步骤一：校验手机号 → 请求验证码 → 进入步骤二
  async function sendCode(e) {
    e.preventDefault();
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setMsg('请输入正确的手机号');
      return;
    }
    setLoading(true);
    setMsg('');
    try {
      const res = await fetch('/api/auth/phone/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      // 成功条件：HTTP 2xx 且未显式返回 ok:false
      if (res.ok && data.ok !== false) {
        // [DEV ONLY] dev 环境响应里带 code 字段便于演示；prod 不会返回此字段
        if (data.code) setDemoCode(data.code);
        setStep(2);
        setCode('');
        startCountdown();
      } else if (res.status === 429) {
        setMsg('验证码发送过于频繁，请 60 秒后再试');
      } else if (res.status === 403) {
        setMsg('手机号登录未开启');
      } else {
        setMsg(data.error || '验证码发送失败，请重试');
      }
    } catch (err) {
      setMsg('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  }

  // 步骤二：校验验证码 → 建立会话登录
  async function verifyCode(e) {
    e.preventDefault();
    if (code.length !== 6) {
      setMsg('请输入完整的 6 位验证码');
      return;
    }
    setLoading(true);
    setMsg('');
    try {
      const res = await fetch('/api/auth/phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code }),
      });
      const data = await res.json();
      if (res.ok && data.ok !== false) {
        router.push('/home');
      } else if (res.status === 403) {
        setMsg('手机号登录未开启');
      } else {
        setMsg(data.error || '验证码错误或已过期，请重新输入');
      }
    } catch (err) {
      setMsg('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  }

  // 返回步骤一重新输入手机号（保留倒计时状态）
  function backToStep1() {
    setStep(1);
    setCode('');
    setDemoCode('');
    setMsg('');
  }

  return (
    <div className="min-h-screen w-full flex font-sans">
      {/* 左侧品牌面板 */}
      <div className="relative hidden md:flex md:w-1/2 flex-col justify-center px-16 overflow-hidden bg-cream">
        {/* 柔光晕（刻意铺在文字之后） */}
        <div className="pointer-events-none absolute -top-20 -left-20 w-96 h-96 rounded-full bg-coral/30 blur-3xl" />
        <div className="pointer-events-none absolute top-40 left-40 w-80 h-80 rounded-full bg-sky/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 left-20 w-72 h-72 rounded-full bg-story/40 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-story flex items-center justify-center text-ink font-bold text-xl">芽</div>
            <span className="text-2xl font-bold text-ink">小芽教师</span>
          </div>
          <h1 className="text-4xl font-bold text-ink leading-snug mb-4">
            让 AI 成为
            <br />
            你的备课搭子
          </h1>
          <p className="text-subink text-lg mb-10">微信扫码，一分钟进入智能体工作站</p>

          {/* 学校标志（光晕托底） */}
          <div className="w-28 h-28 rounded-full bg-white shadow-soft flex items-center justify-center text-coral text-3xl border-4 border-white">
            🏫
          </div>
          <p className="mt-3 text-mutink text-sm">阿鲁科尔沁旗扎嘎斯台第二小学</p>
        </div>
      </div>

      {/* 右侧登录卡片 */}
      <div className="flex w-full md:w-1/2 items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="bg-white rounded-2xl shadow-soft p-8 border border-line">
            <h2 className="text-xl font-bold text-ink mb-1">微信扫码登录</h2>
            <p className="text-mutink text-sm mb-6">使用微信扫一扫，安全快捷</p>

            {/* 二维码占位 */}
            <div className="mx-auto w-44 h-44 rounded-xl border border-line bg-cream flex items-center justify-center mb-5 relative">
              <div className="grid grid-cols-4 gap-1.5 opacity-70">
                {Array.from({ length: 16 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-8 h-8 rounded-sm ${i % 3 === 0 ? 'bg-ink' : 'bg-line2'}`}
                  />
                ))}
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 rounded-lg bg-wechat flex items-center justify-center text-white text-xl">微</div>
              </div>
            </div>

            <button
              onClick={wechatLogin}
              disabled={loading}
              className="w-full h-12 rounded-full bg-wechat text-white font-bold text-base flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60"
            >
              {loading ? '登录中…' : wxEnabled ? '微信扫码登录' : '微信授权登录（模拟）'}
            </button>

            <div className="flex items-center gap-3 my-5 text-mutink text-xs">
              <div className="h-px flex-1 bg-line" />
              或
              <div className="h-px flex-1 bg-line" />
            </div>

            {/* 手机号登录（两步流程） */}
            {step === 1 ? (
              <form onSubmit={sendCode} className="flex flex-col gap-3">
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
                  placeholder="手机号登录（备选）"
                  inputMode="numeric"
                  maxLength={11}
                  className="h-12 rounded-xl border border-line px-4 text-ink outline-none focus:border-story"
                />
                <button
                  type="submit"
                  disabled={loading || countdown > 0}
                  className="h-12 rounded-xl border border-line bg-white text-ink font-semibold hover:border-story disabled:opacity-60"
                >
                  {loading ? '发送中…' : countdown > 0 ? `${countdown}s 后重发` : '获取验证码'}
                </button>
              </form>
            ) : (
              <form onSubmit={verifyCode} className="flex flex-col gap-3">
                <p className="text-subink text-sm">验证码已发送至 {phone}</p>
                <CodeInput code={code} setCode={setCode} disabled={loading} />
                {demoCode && (
                  <p className="text-mutink text-xs">
                    演示验证码：{demoCode}（仅 dev 环境可见，prod 不会返回）
                  </p>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="h-12 rounded-xl border border-line bg-white text-ink font-semibold hover:border-story disabled:opacity-60"
                >
                  {loading ? '登录中…' : '登录'}
                </button>
                <button
                  type="button"
                  onClick={backToStep1}
                  className="self-center text-mutink text-sm hover:text-ink"
                >
                  返回重新输入手机号
                </button>
              </form>
            )}

            {msg && <p className="text-center text-coral text-sm mt-3">{msg}</p>}
          </div>
          <p className="text-center text-mutink text-xs mt-5">
            {wxEnabled
              ? '已接入微信开放平台，扫码即为真实登录'
              : '演示环境使用「模拟登录」；在 .env.local 配置微信 appid/secret 后自动切换真实扫码'}
          </p>
        </div>
      </div>
    </div>
  );
}
