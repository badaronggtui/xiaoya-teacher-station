'use client';

import { useState } from 'react';

const RESOURCES = [
  { id: 'r1', type: '教案模板', title: '通用教案模板（含三维目标）', subject: '通用', tag: '模板' },
  { id: 'r2', type: '课件', title: '小数的意义 · 课件 PPT', subject: '数学', tag: '课件' },
  { id: 'r3', type: '习题', title: '四年级小数计算专项训练', subject: '数学', tag: '习题' },
  { id: 'r4', type: '课标', title: '数学课程标准（2022）解读', subject: '通用', tag: '资料' },
  { id: 'r5', type: '教案', title: '大数的认识 · 教案', subject: '数学', tag: '教案' },
  { id: 'r6', type: '课件', title: 'My Family · 英语课件', subject: '英语', tag: '课件' },
  { id: 'r7', type: '习题', title: '生字听写卡（二年级上）', subject: '语文', tag: '习题' },
  { id: 'r8', type: '课件', title: '光的反射 · 科学课件', subject: '科学', tag: '课件' },
  { id: 'r9', type: '教案', title: '认识图形 · 教案', subject: '数学', tag: '教案' },
  { id: 'r10', type: '资料', title: '班级管理制度范例', subject: '通用', tag: '资料' },
];

const TAG_COLOR = {
  模板: 'bg-story/20 text-ink',
  课件: 'bg-sky/20 text-sky',
  习题: 'bg-coral/20 text-coral',
  资料: 'bg-subink/15 text-subink',
  教案: 'bg-story/20 text-ink',
};

export default function ResourceCenter({ subjects }) {
  const [kw, setKw] = useState('');
  const [subj, setSubj] = useState('全部');

  const list = RESOURCES.filter((r) => {
    const okSubj = subj === '全部' || r.subject === subj || (subj !== '通用' && r.subject === '通用');
    const okKw = !kw || r.title.includes(kw) || r.type.includes(kw);
    return okSubj && okKw;
  });

  const filters = ['全部', '通用', ...subjects.map((s) => s.name)];

  return (
    <main className="flex-1 overflow-auto p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center bg-cream rounded-full px-4 h-10 w-72 border border-line">
          <span className="text-mutink text-sm">🔍</span>
          <input
            value={kw}
            onChange={(e) => setKw(e.target.value)}
            placeholder="搜索资源名称 / 类型"
            className="bg-transparent outline-none text-sm text-ink ml-2 w-full"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setSubj(f)}
              className={`px-3 py-1.5 rounded-full text-sm border transition ${
                subj === f ? 'bg-story text-ink border-story font-semibold' : 'bg-white text-subink border-line hover:bg-cream'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((r) => (
          <div key={r.id} className="bg-white border border-line rounded-2xl p-5 hover:shadow-soft transition">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-mutink">{r.type}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs ${TAG_COLOR[r.tag] || 'bg-cream text-subink'}`}>{r.tag}</span>
            </div>
            <div className="font-semibold text-ink mb-2">{r.title}</div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-mutink">📚 {r.subject}</span>
              <button className="h-8 px-3 rounded-full bg-story text-ink text-xs font-semibold">查看</button>
            </div>
          </div>
        ))}
        {list.length === 0 && (
          <div className="col-span-full text-center text-mutink text-sm py-10">没有匹配的资源，换个关键词试试。</div>
        )}
      </div>
    </main>
  );
}
