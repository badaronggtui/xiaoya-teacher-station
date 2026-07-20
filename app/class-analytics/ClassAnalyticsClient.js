'use client';
import { useState } from 'react';

const BTN_PRIMARY =
  'px-5 py-2.5 rounded-xl bg-story text-ink font-semibold hover:opacity-90 disabled:opacity-50 transition';

export default function ClassAnalyticsClient({ records }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const total = records.length;
  const names = records.map((r) => r.studentName).filter(Boolean);
  const students = new Set(names).size;
  const avgPct = total
    ? Math.round(records.reduce((s, r) => s + (r.maxScore ? (r.score / r.maxScore) * 100 : 0), 0) / total)
    : 0;
  const weakCount = records.filter((r) => r.maxScore && r.score / r.maxScore < 0.6).length;

  const generate = async () => {
    if (!total) return;
    setLoading(true);
    setMsg('');
    try {
      const r = await fetch('/api/class-analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records }),
      });
      const j = await r.json();
      if (!j.ok) {
        setMsg(j.error || '分析失败');
        return;
      }
      setAnalysis(j.data);
    } catch (e) {
      setMsg('网络错误：' + e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!total) {
    return (
      <main className="flex-1 overflow-auto px-4 sm:px-6 lg:px-8 py-6 app-scroll">
        <div className="bg-white border border-line rounded-2xl p-10 text-center card-hover">
          <div className="text-4xl mb-3">📊</div>
          <h3 className="font-bold text-ink mb-2">还没有批改数据</h3>
          <p className="text-sm text-mutink">
            前往「智能批改」批改几份作业后，这里会自动汇总并生成班级学情。
          </p>
          <a href="/grading" className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-story text-ink font-semibold">
            去批改作业
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-auto px-4 sm:px-6 lg:px-8 py-6 app-scroll">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 概览 */}
        <section className="lg:col-span-2 bg-white border border-line rounded-2xl p-6 card-hover">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h3 className="font-bold text-ink">班级概览</h3>
            <button onClick={generate} disabled={loading} className={BTN_PRIMARY}>
              {loading ? '分析中…' : '🤖 生成班级学情分析'}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-cream rounded-xl p-4">
              <div className="text-mutink text-sm">批改份数</div>
              <div className="text-2xl font-bold text-ink">{total}</div>
            </div>
            <div className="bg-cream rounded-xl p-4">
              <div className="text-mutink text-sm">覆盖学生</div>
              <div className="text-2xl font-bold text-ink">{students}</div>
            </div>
            <div className="bg-cream rounded-xl p-4">
              <div className="text-mutink text-sm">班级平均分</div>
              <div className="text-2xl font-bold text-ink">{avgPct}</div>
            </div>
          </div>
          {msg && <p className="text-sm text-mutink mt-3">{msg}</p>}
        </section>

        {/* 关注信号 */}
        <section className="bg-white border border-line rounded-2xl p-6 card-hover">
          <h3 className="font-bold text-ink mb-4">关注信号</h3>
          <div className="text-3xl font-bold text-coral">{weakCount}</div>
          <div className="text-xs text-mutink mt-1">得分率低于 60% 的批改份数</div>
        </section>

        {analysis && (
          <>
            <section className="lg:col-span-2 bg-white border border-line rounded-2xl p-6 card-hover">
              <h3 className="font-bold text-ink mb-4">知识点掌握度（AI 分析）</h3>
              <div className="flex flex-col gap-4">
                {(analysis.mastery || []).map((m, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-subink">{m.topic}</span>
                      <span className="text-mutink">{m.pct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-cream overflow-hidden">
                      <div
                        className={`h-full rounded-full ${m.pct >= 75 ? 'bg-story' : m.pct >= 60 ? 'bg-sky' : 'bg-coral'}`}
                        style={{ width: `${m.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
            <section className="bg-white border border-line rounded-2xl p-6 card-hover">
              <h3 className="font-bold text-ink mb-4">待辅导学生</h3>
              <div className="flex flex-wrap gap-2">
                {(analysis.focusStudents || []).length ? (
                  (analysis.focusStudents || []).map((n, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-full bg-coral/10 text-coral text-sm">
                      {n}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-mutink">暂无重点名单</span>
                )}
              </div>
            </section>
            <section className="lg:col-span-2 bg-white border border-line rounded-2xl p-6 card-hover">
              <h3 className="font-bold text-ink mb-4">共性薄弱点</h3>
              <ul className="list-disc pl-5 text-sm text-subink space-y-1">
                {(analysis.weakPoints || []).map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </section>
            <section className="bg-white border border-line rounded-2xl p-6 card-hover">
              <h3 className="font-bold text-ink mb-4">分层教学建议</h3>
              <div className="flex flex-col gap-2">
                {(analysis.suggestions || []).map((s, i) => (
                  <div key={i} className="px-3 py-2 rounded-xl bg-cream border border-line">
                    <div className="text-xs font-semibold text-story">{s.level}</div>
                    <div className="text-sm text-subink mt-0.5">{s.text}</div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {!analysis && (
          <section className="lg:col-span-3 bg-cream border border-line rounded-2xl p-6 text-center">
            <p className="text-sm text-mutink">
              点击上方「生成班级学情分析」，豆包将基于 {total} 份批改记录生成知识点掌握度、共性薄弱点与分层教学建议。
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
