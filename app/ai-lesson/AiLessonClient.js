'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useToast } from '@/components/ui/ToastProvider';

const GRADE_OPTIONS = [
  '一年级上册', '一年级下册',
  '二年级上册', '二年级下册',
  '三年级上册', '三年级下册',
  '四年级上册', '四年级下册',
  '五年级上册', '五年级下册',
  '六年级上册', '六年级下册',
];

export default function AiLessonClient({ subjects = [] }) {
  const [subject, setSubject] = useState('数学');
  const [grade, setGrade] = useState('四年级下册');
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(null);
  const [lessonResult, setLessonResult] = useState(null);
  const [pptResult, setPptResult] = useState(null);
  const [aiStatus, setAiStatus] = useState(null);

  // 保存 / 历史
  const [savedId, setSavedId] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editLesson, setEditLesson] = useState('');
  const [editPpt, setEditPpt] = useState('');

  const toast = useToast();

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch('/api/ai-lessons', { method: 'GET' });
      const data = await res.json();
      if (data.ok) setHistory(data.list || []);
    } catch {
      /* ignore */
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function generate(type) {
    if (!topic.trim()) {
      toast.error('请输入课题名称');
      return;
    }
    const action = type === 'lesson' ? 'generate-lesson-plan' : 'generate-ppt-outline';
    setLoading(type);
    if (type === 'lesson') {
      setLessonResult(null);
      setSavedId(null);
    } else {
      setPptResult(null);
    }
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          context: { subject, grade, title: topic.trim() },
        }),
      });
      const data = await res.json();
      if (data.ok) {
        if (type === 'lesson') setLessonResult(data.text);
        else setPptResult(data.text);
        setAiStatus(data.degraded ? 'template' : 'llm');
        if (data.degraded) {
          toast.info('当前为模板生成，配置大模型 Key 后自动切换为真 AI');
        } else {
          toast.success(type === 'lesson' ? '教案生成成功！' : 'PPT 大纲生成成功！');
        }
      } else {
        toast.error(data.error || '生成失败，请重试');
      }
    } catch {
      toast.error('网络错误，请稍后重试');
    } finally {
      setLoading(null);
    }
  }

  async function savePlan() {
    if (!lessonResult) {
      toast.error('请先生成教案');
      return;
    }
    try {
      const res = await fetch('/api/ai-lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: savedId || undefined,
          subject,
          grade,
          title: topic.trim(),
          lessonPlan: lessonResult,
          pptOutline: pptResult || null,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setSavedId(data.id);
        toast.success('已保存到「我的教案」');
        loadHistory();
      } else {
        toast.error(data.error || '保存失败');
      }
    } catch {
      toast.error('保存失败，请重试');
    }
  }

  async function deletePlan(id) {
    if (!confirm('确定删除这条备课记录吗？')) return;
    try {
      const res = await fetch(`/api/ai-lessons/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.ok) {
        toast.success('已删除');
        if (id === savedId) {
          setSavedId(null);
          setLessonResult(null);
          setPptResult(null);
          setEditing(false);
        }
        loadHistory();
      } else {
        toast.error(data.error || '删除失败');
      }
    } catch {
      toast.error('删除失败，请重试');
    }
  }

  function openHistory(item) {
    setSavedId(item.id);
    setSubject(item.subject);
    setGrade(item.grade);
    setTopic(item.title);
    setLessonResult(item.lessonPlan);
    setPptResult(item.pptOutline || null);
    setAiStatus('llm');
    setEditing(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startEdit() {
    setEditLesson(lessonResult || '');
    setEditPpt(pptResult || '');
    setEditing(true);
  }

  async function saveEdit() {
    try {
      const res = await fetch('/api/ai-lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: savedId,
          subject,
          grade,
          title: topic.trim(),
          lessonPlan: editLesson,
          pptOutline: editPpt || null,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setLessonResult(editLesson);
        setPptResult(editPpt || null);
        setEditing(false);
        toast.success('修改已保存');
        loadHistory();
      } else {
        toast.error(data.error || '保存失败');
      }
    } catch {
      toast.error('保存失败，请重试');
    }
  }

  function copyText(text) {
    navigator.clipboard?.writeText(text);
    toast.info('已复制到剪贴板');
  }

  return (
    <main className="flex-1 overflow-auto px-4 sm:px-6 lg:px-8 py-6 app-scroll">
      {/* 标题区 */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-ink mb-1">🤖 AI 备课助手</h2>
        <p className="text-mutink">输入学科、年级和课题，AI 帮你一键生成完整教案和 PPT 大纲</p>
        {aiStatus && (
          <span
            className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${
              aiStatus === 'llm'
                ? 'bg-green-100 text-green-700'
                : 'bg-amber-100 text-amber-700'
            }`}
          >
            {aiStatus === 'llm' ? '✅ 豆包大模型驱动' : '⏳ 模板模式（待配置大模型 Key）'}
          </span>
        )}
      </div>

      {/* 输入表单 */}
      <div className="bg-white border border-line rounded-2xl p-5 sm:p-6 mb-6 max-w-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold text-ink mb-2">学科</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-line bg-white text-ink text-sm outline-none focus:ring-2 focus:ring-story"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.emoji} {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink mb-2">年级</label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-line bg-white text-ink text-sm outline-none focus:ring-2 focus:ring-story"
            >
              {GRADE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink mb-2">课题</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !loading) generate('lesson');
              }}
              placeholder="如：小数的意义"
              className="w-full h-11 px-3 rounded-xl border border-line bg-white text-ink text-sm outline-none focus:ring-2 focus:ring-story"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            disabled={!topic.trim() || loading === 'lesson'}
            onClick={() => generate('lesson')}
            className="h-12 px-6 rounded-xl bg-story text-ink font-bold text-sm disabled:opacity-60 hover:opacity-90 transition flex items-center gap-2"
          >
            {loading === 'lesson' ? (
              <>
                <span className="inline-block w-4 h-4 border-2 border-ink/30 border-t-ink rounded-full animate-spin" />
                正在生成教案…
              </>
            ) : (
              '✨ 一键生成教案'
            )}
          </button>
          {lessonResult && (
            <button
              onClick={savePlan}
              className="h-12 px-5 rounded-xl bg-green-600 text-white font-bold text-sm hover:bg-green-700 transition flex items-center gap-2"
            >
              {savedId ? '💾 更新保存' : '💾 保存到我的教案'}
            </button>
          )}
          {lessonResult && savedId && (
            <button
              onClick={startEdit}
              className="h-12 px-5 rounded-xl bg-cream border border-line text-subink font-semibold text-sm hover:bg-line/20 transition"
            >
              ✏️ 编辑
            </button>
          )}
        </div>
      </div>

      {/* 编辑模式 */}
      {editing && (
        <div className="bg-white border border-line rounded-2xl p-5 sm:p-6 mb-6 max-w-3xl">
          <h3 className="font-bold text-ink mb-3">✏️ 编辑教案内容</h3>
          <label className="block text-xs font-semibold text-mutink mb-1">教案</label>
          <textarea
            value={editLesson}
            onChange={(e) => setEditLesson(e.target.value)}
            rows={12}
            className="w-full px-3 py-2 rounded-xl border border-line bg-white text-ink text-sm leading-7 outline-none focus:ring-2 focus:ring-story mb-3 font-mono"
          />
          <label className="block text-xs font-semibold text-mutink mb-1">PPT 大纲</label>
          <textarea
            value={editPpt}
            onChange={(e) => setEditPpt(e.target.value)}
            rows={8}
            className="w-full px-3 py-2 rounded-xl border border-line bg-white text-ink text-sm leading-7 outline-none focus:ring-2 focus:ring-story mb-3 font-mono"
          />
          <div className="flex gap-3">
            <button
              onClick={saveEdit}
              className="h-10 px-5 rounded-xl bg-green-600 text-white font-bold text-sm hover:bg-green-700 transition"
            >
              💾 保存修改
            </button>
            <button
              onClick={() => setEditing(false)}
              className="h-10 px-5 rounded-xl bg-cream border border-line text-subink font-semibold text-sm hover:bg-line/20 transition"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {/* 教案结果 */}
      {lessonResult && !editing && (
        <div className="bg-white border border-line rounded-2xl p-5 sm:p-6 mb-6 max-w-3xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-ink">📝 生成教案</h3>
            <div className="flex gap-2">
              <button
                onClick={() => copyText(lessonResult)}
                className="px-3 py-1 rounded-full bg-cream border border-line text-xs text-subink hover:bg-line/20"
              >
                复制
              </button>
              <Link
                href="/editor/lesson-plan"
                className="px-3 py-1 rounded-full bg-story text-ink text-xs font-bold"
              >
                去编辑器
              </Link>
            </div>
          </div>
          <div className="text-subink text-sm leading-7 whitespace-pre-wrap">
            {lessonResult}
          </div>
          {/* 生成PPT按钮 */}
          <div className="mt-4 pt-4 border-t border-line">
            <button
              disabled={loading === 'ppt'}
              onClick={() => generate('ppt')}
              className="h-10 px-4 rounded-xl bg-sky/20 text-sky font-semibold text-sm disabled:opacity-60 hover:bg-sky/30 transition"
            >
              {loading === 'ppt' ? '📊 正在生成 PPT 大纲…' : '📊 生成 PPT 大纲'}
            </button>
          </div>
        </div>
      )}

      {/* PPT大纲结果 */}
      {pptResult && !editing && (
        <div className="bg-white border border-line rounded-2xl p-5 sm:p-6 mb-6 max-w-3xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-ink">📊 PPT 大纲</h3>
            <div className="flex gap-2">
              <button
                onClick={() => copyText(pptResult)}
                className="px-3 py-1 rounded-full bg-cream border border-line text-xs text-subink hover:bg-line/20"
              >
                复制
              </button>
              <Link
                href="/editor/courseware"
                className="px-3 py-1 rounded-full bg-story text-ink text-xs font-bold"
              >
                去课件编辑器
              </Link>
            </div>
          </div>
          <div className="text-subink text-sm leading-7 whitespace-pre-wrap">
            {pptResult}
          </div>
        </div>
      )}

      {/* 我的教案历史 */}
      <div className="max-w-3xl">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-ink text-lg">📚 我的教案</h3>
          {historyLoading && <span className="text-xs text-mutink">加载中…</span>}
        </div>
        {history.length === 0 && !historyLoading && (
          <div className="bg-white border border-dashed border-line rounded-2xl p-6 text-center text-mutink text-sm">
            还没有保存的教案。生成后点击「保存到我的教案」即可留档。
          </div>
        )}
        <div className="flex flex-col gap-3">
          {history.map((h) => (
            <div
              key={h.id}
              className="bg-white border border-line rounded-2xl p-4 flex items-center justify-between hover:border-story/60 transition"
            >
              <button
                onClick={() => openHistory(h)}
                className="text-left flex-1 min-w-0"
              >
                <div className="font-semibold text-ink truncate">{h.title}</div>
                <div className="text-xs text-mutink mt-0.5">
                  {h.subject} · {h.grade} ·{' '}
                  {new Date(h.updatedAt).toLocaleString('zh-CN', {
                    month: 'numeric',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </button>
              <button
                onClick={() => deletePlan(h.id)}
                className="ml-3 px-3 py-1.5 rounded-full text-xs text-coral hover:bg-coral/10 shrink-0"
              >
                删除
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 底部提示 */}
      {!lessonResult && !pptResult && history.length === 0 && (
        <div className="text-center py-12 max-w-2xl">
          <div className="text-5xl mb-4">📚</div>
          <p className="text-mutink text-sm">
            填写课题信息，点击「一键生成教案」，AI 将依据课标生成完整教学设计。
            <br />
            生成教案后还可一键生成配套 PPT 大纲，并保存到「我的教案」。
          </p>
        </div>
      )}
    </main>
  );
}
