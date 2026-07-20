'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useToast } from './ui/ToastProvider';

/**
 * 编辑器右侧 AI 备课助手面板（真实调用 /api/ai/generate）。
 * 响应式：
 *  - ≥640px（sm 及以上）：右侧固定栏 w-60
 *  - <640px：悬浮按钮 + 底部抽屉（不占文档宽度）
 * 桌面侧栏与移动抽屉共用同一份面板内容 panelContent。
 *
 * props:
 *  - context: { id, title, subject, kind } 供后端补全上下文
 *  - actions: [{ label, action?, href?, primary? }]
 *    · 有 action → 调 AI 接口
 *    · 有 href   → 作为链接（如导出 HTML）
 */
export default function AiPanel({ title = 'AI 备课助手', suggestion, context, actions = [] }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(null);
  const [result, setResult] = useState(null);
  const [adopted, setAdopted] = useState(false);
  const [open, setOpen] = useState(false);
  const toast = useToast();

  const closeBtnRef = useRef(null);
  const fabRef = useRef(null);

  async function run(action, extra = {}) {
    setLoading(action);
    setResult(null);
    setAdopted(false);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, context: { ...context, ...extra } }),
      });
      const data = await res.json();
      if (data.ok) {
        setResult(data.text);
      } else {
        setResult('生成失败，请重试');
        toast.error('AI 生成失败，请稍后重试');
      }
    } catch {
      setResult('网络错误，请稍后重试');
      toast.error('网络错误，请稍后重试');
    } finally {
      setLoading(null);
    }
  }

  // 移动抽屉无障碍：Esc 关闭 + 锁 body 滚动 + 焦点管理
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    fabRef.current?.focus();
  };

  // 面板内容：桌面侧栏与移动抽屉共用
  const panelContent = (
    <>
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-story flex items-center justify-center">✨</div>
        <div>
          <div className="font-bold text-ink text-sm">{title}</div>
          <div className="text-xs text-mutink">随时帮你完善</div>
        </div>
      </div>

      {suggestion && (
        <div className="rounded-xl bg-story/15 p-3.5">
          <p className="text-subink text-xs leading-relaxed">{suggestion}</p>
        </div>
      )}

      <div className="flex flex-col gap-2 mt-1">
        {actions.map((a, i) =>
          a.href ? (
            <Link
              key={i}
              href={a.href}
              className={`h-11 rounded-xl flex items-center justify-center text-sm font-semibold border border-line ${
                a.primary ? 'bg-story text-ink' : 'bg-white text-ink'
              }`}
            >
              {a.label}
            </Link>
          ) : (
            <button
              key={i}
              disabled={loading === a.action}
              onClick={() => run(a.action)}
              className={`h-11 rounded-xl flex items-center justify-center text-sm font-semibold border border-line ${
                a.primary ? 'bg-story text-ink' : 'bg-white text-ink'
              } disabled:opacity-60`}
            >
              {loading === a.action ? '生成中…' : a.label}
            </button>
          )
        )}
      </div>

      {result && (
        <div className="rounded-xl bg-cream border border-line p-3.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-ink">AI 生成结果</span>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(result);
                toast.info('已复制到剪贴板');
              }}
              className="text-xs text-mutink hover:text-ink"
            >
              复制
            </button>
          </div>
          <p className="text-subink text-xs leading-relaxed whitespace-pre-wrap">{result}</p>
          <div className="mt-3">
            {!adopted ? (
              <button
                onClick={() => {
                  setAdopted(true);
                  toast.success('已采纳到教案', { title: '采纳成功' });
                }}
                className="px-3 py-1 rounded-full bg-story text-ink text-xs font-bold"
              >
                采纳
              </button>
            ) : (
              <span className="text-xs text-story font-bold">✓ 已采纳</span>
            )}
          </div>
        </div>
      )}

      <div className="mt-auto rounded-xl bg-cream border border-line p-3 flex items-center gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="让 AI 帮你完善这一课…"
          className="bg-transparent outline-none text-xs text-ink w-full"
        />
        <button
          disabled={!text || loading === 'chat'}
          onClick={() => {
            const t = text;
            setText('');
            run('chat', { prompt: t });
          }}
          className="w-7 h-7 rounded-full bg-story text-ink flex items-center justify-center text-sm shrink-0 disabled:opacity-60"
        >
          →
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* 桌面：右侧固定栏（≥640px 显示） */}
      <aside className="hidden sm:flex w-60 shrink-0 h-full bg-white border-l border-line p-5 flex flex-col gap-4 overflow-auto app-scroll">
        {panelContent}
      </aside>

      {/* 移动：悬浮按钮 + 底部抽屉（<640px 显示） */}
      <button
        ref={fabRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="打开 AI 备课助手"
        aria-expanded={open}
        aria-controls="ai-drawer"
        className="sm:hidden fixed bottom-4 right-4 z-40 w-14 h-14 rounded-full bg-story text-ink shadow-soft flex items-center justify-center text-xl active:scale-95 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-story"
      >
        ✨
      </button>

      <div
        className={`fixed inset-0 z-50 sm:hidden ${open ? '' : 'pointer-events-none'}`}
        aria-hidden={!open}
      >
        {/* 遮罩 */}
        <div
          onClick={close}
          className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* 底部抽屉面板 */}
        <div
          id="ai-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="AI 备课助手"
          className={`absolute inset-x-0 bottom-0 max-h-[82vh] bg-white rounded-t-3xl shadow-soft flex flex-col transition-transform duration-300 motion-reduce:transition-none ${
            open ? 'translate-y-0' : 'translate-y-full'
          }`}
        >
          <div className="relative px-5 pt-3 shrink-0">
            <div className="w-10 h-1.5 rounded-full bg-line mx-auto" />
            <button
              ref={closeBtnRef}
              type="button"
              onClick={close}
              aria-label="关闭 AI 备课助手"
              className="absolute right-4 top-2 w-8 h-8 rounded-lg flex items-center justify-center text-mutink hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-story"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-auto app-scroll px-5 pb-6 pt-2 flex flex-col gap-4">
            {panelContent}
          </div>
        </div>
      </div>
    </>
  );
}
