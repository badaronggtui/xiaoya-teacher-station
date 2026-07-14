'use client';

import { useState } from 'react';
import Link from 'next/link';

/**
 * 编辑器右侧 AI 备课助手面板（真实调用 /api/ai/generate）。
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
      setResult(data.ok ? data.text : '生成失败，请重试');
    } catch {
      setResult('网络错误，请稍后重试');
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="w-60 shrink-0 h-full bg-white border-l border-line p-5 flex flex-col gap-4 overflow-auto">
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
              onClick={() => navigator.clipboard?.writeText(result)}
              className="text-xs text-mutink hover:text-ink"
            >
              复制
            </button>
          </div>
          <p className="text-subink text-xs leading-relaxed whitespace-pre-wrap">{result}</p>
          <div className="mt-3">
            {!adopted ? (
              <button
                onClick={() => setAdopted(true)}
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
    </div>
  );
}
