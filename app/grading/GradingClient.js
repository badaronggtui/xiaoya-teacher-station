'use client';
import { useCallback, useEffect, useState } from 'react';

const INPUT =
  'w-full px-3 py-2 rounded-xl border border-line bg-cream text-sm text-ink outline-none focus:ring-2 focus:ring-story';
const BTN_PRIMARY =
  'px-5 py-2.5 rounded-xl bg-story text-ink font-semibold hover:opacity-90 disabled:opacity-50 transition';
const BTN_GHOST =
  'px-5 py-2.5 rounded-xl border border-story text-story font-semibold hover:bg-story/10 disabled:opacity-50 transition';

function ResultCard({ data, raw, degraded }) {
  if (data && Array.isArray(data.items)) {
    const pct = data.totalMax ? Math.round((data.totalScore / data.totalMax) * 100) : 0;
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-4 py-2 rounded-xl bg-story/15 text-ink font-bold">
            总分 {data.totalScore} / {data.totalMax}（{pct} 分）
          </div>
          {degraded && (
            <span className="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">模板模式</span>
          )}
        </div>
        <div className="flex flex-col gap-3">
          {data.items.map((it) => (
            <div key={it.index} className="border border-line rounded-xl p-4 bg-white">
              <div className="flex items-start gap-3">
                <span className="text-xl leading-none mt-0.5">{it.isCorrect ? '✅' : '❌'}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink">第 {it.index} 题</span>
                    <span className="text-sm text-subink">
                      {it.score}/{it.maxScore}
                    </span>
                  </div>
                  <p className="text-sm text-subink mt-1 whitespace-pre-wrap">{it.comment}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        {data.summary && (
          <div className="rounded-xl bg-cream border border-line p-4">
            <div className="text-sm font-semibold text-ink mb-1">整体评语</div>
            <p className="text-sm text-subink whitespace-pre-wrap">{data.summary}</p>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="rounded-xl bg-cream border border-line p-4">
      <pre className="text-sm text-subink whitespace-pre-wrap font-sans">{raw || '（无内容）'}</pre>
    </div>
  );
}

export default function GradingClient({ user }) {
  const [subject, setSubject] = useState('数学');
  const [grade, setGrade] = useState('四年级下册');
  const [title, setTitle] = useState('小数的意义');
  const [studentName, setStudentName] = useState('');
  const [questions, setQuestions] = useState([{ q: '', answer: '' }]);
  const [studentWork, setStudentWork] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const [msg, setMsg] = useState('');
  const [history, setHistory] = useState([]);
  const [viewRec, setViewRec] = useState(null);

  const loadHistory = useCallback(async () => {
    try {
      const r = await fetch('/api/gradings');
      const j = await r.json();
      if (j.ok) setHistory(j.list);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const updateQ = (i, field, val) =>
    setQuestions((qs) => qs.map((q, idx) => (idx === i ? { ...q, [field]: val } : q)));
  const addQ = () => setQuestions((qs) => [...qs, { q: '', answer: '' }]);
  const removeQ = (i) =>
    setQuestions((qs) => (qs.length > 1 ? qs.filter((_, idx) => idx !== i) : qs));

  const runGrade = async () => {
    const valid = questions.filter((q) => q.q.trim() && q.answer.trim());
    if (!valid.length) {
      setMsg('请至少填写一道题及标准答案');
      return;
    }
    if (!studentWork.trim()) {
      setMsg('请填写学生作答');
      return;
    }
    setMsg('');
    setLoading(true);
    setResult(null);
    try {
      const r = await fetch('/api/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, grade, title, studentName, questions: valid, studentWork }),
      });
      const j = await r.json();
      if (!j.ok) {
        setMsg(j.error || '批改失败');
        return;
      }
      setResult({ data: j.data, raw: j.raw, degraded: j.degraded });
    } catch (e) {
      setMsg('网络错误：' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const saveGrade = async () => {
    if (!result || !result.data) {
      setMsg('请先生成批改结果');
      return;
    }
    setSaving(true);
    setMsg('');
    try {
      const r = await fetch('/api/gradings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          grade,
          title,
          studentName,
          questions: questions.filter((q) => q.q.trim() && q.answer.trim()),
          studentWork,
          score: result.data.totalScore ?? 0,
          maxScore: result.data.totalMax ?? 100,
          feedback: JSON.stringify(result.data),
        }),
      });
      const j = await r.json();
      if (!j.ok) {
        setMsg(j.error || '保存失败');
        return;
      }
      setMsg('已保存到「我的批改」');
      await loadHistory();
    } catch (e) {
      setMsg('保存失败：' + e.message);
    } finally {
      setSaving(false);
    }
  };

  const delRec = async (id) => {
    if (!confirm('确定删除这条批改记录？')) return;
    try {
      await fetch(`/api/gradings/${id}`, { method: 'DELETE' });
      await loadHistory();
      if (viewRec && viewRec.id === id) setViewRec(null);
    } catch {
      /* ignore */
    }
  };

  const viewRecord = (rec) => {
    let data = null;
    try {
      data = JSON.parse(rec.feedback);
    } catch {
      /* ignore */
    }
    setViewRec({ ...rec, parsed: data });
  };

  return (
    <main className="flex-1 overflow-auto px-4 sm:px-6 lg:px-8 py-6 app-scroll">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 左：表单 + 结果 */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          <section className="bg-white border border-line rounded-2xl p-6 card-hover">
            <h3 className="font-bold text-ink mb-4">作业信息</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <input className={INPUT} placeholder="学科" value={subject} onChange={(e) => setSubject(e.target.value)} />
              <input className={INPUT} placeholder="年级" value={grade} onChange={(e) => setGrade(e.target.value)} />
              <input className={INPUT} placeholder="课题" value={title} onChange={(e) => setTitle(e.target.value)} />
              <input className={INPUT} placeholder="学生姓名（选填）" value={studentName} onChange={(e) => setStudentName(e.target.value)} />
            </div>

            <div className="mt-4 flex flex-col gap-3">
              {questions.map((q, i) => (
                <div key={i} className="flex gap-2 items-start">
                  <div className="flex-1">
                    <input
                      className={INPUT}
                      placeholder={`第 ${i + 1} 题 题目`}
                      value={q.q}
                      onChange={(e) => updateQ(i, 'q', e.target.value)}
                    />
                    <input
                      className={`${INPUT} mt-2`}
                      placeholder="标准答案"
                      value={q.answer}
                      onChange={(e) => updateQ(i, 'answer', e.target.value)}
                    />
                  </div>
                  <button
                    onClick={() => removeQ(i)}
                    className="mt-2 px-2 py-1 text-coral text-sm rounded-lg hover:bg-coral/10"
                    title="删除此题"
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button onClick={addQ} className="self-start text-sm text-story font-medium hover:underline">
                + 添加题目
              </button>
            </div>

            <div className="mt-4">
              <label className="text-sm text-subink">学生作答</label>
              <textarea
                className={`${INPUT} mt-1`}
                rows={5}
                placeholder="粘贴学生作答内容（可逐题，也可整体）"
                value={studentWork}
                onChange={(e) => setStudentWork(e.target.value)}
              />
            </div>

            <div className="mt-4 flex items-center gap-3 flex-wrap">
              <button onClick={runGrade} disabled={loading} className={BTN_PRIMARY}>
                {loading ? '豆包批改中…' : '🤖 AI 批改'}
              </button>
              {result && (
                <button onClick={saveGrade} disabled={saving} className={BTN_GHOST}>
                  {saving ? '保存中…' : '💾 保存到我的批改'}
                </button>
              )}
            </div>
            {msg && <p className="text-sm text-mutink mt-3">{msg}</p>}
          </section>

          {result && (
            <section className="bg-white border border-line rounded-2xl p-6 card-hover">
              <h3 className="font-bold text-ink mb-4">批改结果</h3>
              <ResultCard data={result.data} raw={result.raw} degraded={result.degraded} />
            </section>
          )}
        </div>

        {/* 右：我的批改历史 */}
        <div className="flex flex-col gap-5">
          <section className="bg-white border border-line rounded-2xl p-6 card-hover">
            <h3 className="font-bold text-ink mb-4">我的批改</h3>
            {history.length === 0 ? (
              <p className="text-sm text-mutink">还没有批改记录，生成后点击保存即可在此查看。</p>
            ) : (
              <div className="flex flex-col gap-2">
                {history.map((rec) => (
                  <div key={rec.id} className="px-4 py-3 rounded-xl bg-cream border border-line">
                    <div className="flex items-center justify-between gap-2">
                      <button onClick={() => viewRecord(rec)} className="text-left min-w-0">
                        <div className="text-sm text-ink font-medium truncate">{rec.title}</div>
                        <div className="text-xs text-mutink">
                          {rec.subject} · {rec.studentName || '匿名'} · {rec.score}/{rec.maxScore}
                        </div>
                      </button>
                      <button onClick={() => delRec(rec.id)} className="text-xs text-coral px-2 shrink-0 hover:underline">
                        删除
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {viewRec && (
            <section className="bg-white border border-line rounded-2xl p-6 card-hover">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-ink">批改详情</h3>
                <button onClick={() => setViewRec(null)} className="text-xs text-mutink hover:underline">
                  关闭
                </button>
              </div>
              <ResultCard data={viewRec.parsed} raw={viewRec.feedback} degraded={false} />
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
