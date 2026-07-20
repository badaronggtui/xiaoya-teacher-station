'use client';

import { useState } from 'react';
import AiPanel from '@/components/AiPanel';

export default function CoursewareEditor({ cw }) {
  const [cur, setCur] = useState(0);
  const slide = cw.slides[cur];

  return (
    <div className="flex-1 flex min-h-0">
      {/* 左侧幻灯片栏 */}
      <aside className="w-52 shrink-0 border-r border-line bg-white p-4 overflow-auto no-scrollbar">
        <div className="text-xs text-mutink mb-3">幻灯片</div>
        <div className="flex flex-col gap-2">
          {cw.slides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setCur(i)}
              className={`text-left rounded-xl border p-3 ${
                i === cur ? 'border-story bg-story/10' : 'border-line bg-cream hover:border-story'
              }`}
            >
              <div className="text-xs text-mutink">{i + 1}</div>
              <div className="text-sm text-ink truncate">{s.title}</div>
            </button>
          ))}
        </div>
      </aside>

      {/* 中间画布 */}
      <main className="flex-1 overflow-auto p-8 flex items-start justify-center bg-cream app-scroll">
        <div className="w-full max-w-3xl aspect-[4/3] bg-white rounded-2xl border border-line shadow-card p-12 flex flex-col">
          <div className="text-mutink text-sm mb-4">{cur + 1} / {cw.slides.length}</div>
          <h1 className="text-4xl font-bold text-ink mb-8">{slide.title}</h1>
          <ul className="flex flex-col gap-4">
            {slide.bullets.map((b, k) => (
              <li key={k} className="flex gap-3 text-xl text-subink">
                <span className="w-2.5 h-2.5 rounded-sm bg-story mt-3 shrink-0" />
                {b}
              </li>
            ))}
          </ul>
          {slide.note && (
            <div className="mt-auto bg-story/15 rounded-xl p-4 text-sm text-subink">
              💡 讲授提示：{slide.note}
            </div>
          )}
        </div>
      </main>

      {/* 右侧 AI 面板 */}
      <AiPanel
        context={{ id: cw.id, title: cw.title, subject: cw.subject, kind: 'courseware' }}
        suggestion="已生成 6 页课件大纲，是否需要补充例题或互动环节？"
        actions={[
          { label: '生成随堂例题', action: 'practice-questions' },
          { label: '补充互动环节', action: 'add-interaction' },
          { label: '导出为 HTML 网页', primary: true, href: `/api/export/html?id=${cw.id}` },
        ]}
      />
    </div>
  );
}
