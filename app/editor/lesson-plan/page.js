import { redirect } from 'next/navigation';
import dynamic from 'next/dynamic';
import { getSession } from '@/lib/auth';
import { getLessonPlan } from '@/lib/store';
import AppShell from '@/components/AppShell';
import MobileNav from '@/components/MobileNav';
import Link from 'next/link';

// 编辑器重组件按需代码分割，降低首屏 JS 体积（改善 TBT / LCP）
const EditorActions = dynamic(() => import('@/components/EditorActions'), {
  ssr: true,
  loading: () => (
    <div className="flex items-center gap-2" aria-hidden="true">
      <div className="h-9 w-16 rounded-full bg-line/60 animate-pulse" />
      <div className="h-9 w-16 rounded-full bg-line/60 animate-pulse" />
    </div>
  ),
});
const AiPanel = dynamic(() => import('@/components/AiPanel'), {
  ssr: true,
  loading: () => (
    <div className="hidden sm:flex w-60 shrink-0 h-full bg-white border-l border-line p-5" aria-hidden="true" />
  ),
});

export default async function LessonPlanEditorPage() {
  const user = await getSession();
  if (!user) redirect('/login');

  const plan = await getLessonPlan('lp-math-decimal');

  const outline = [
    { key: 'goal', label: '教学目标' },
    { key: 'focus', label: '教学重难点' },
    { key: 'process', label: '教学过程', children: ['导入新课', '探究新知', '巩固练习'] },
    { key: 'board', label: '板书设计' },
    { key: 'homework', label: '作业布置' },
  ];

  return (
    <AppShell
      active="lesson"
      user={user}
      header={
        <header className="h-14 shrink-0 border-b border-line bg-white flex items-center justify-between px-3 sm:px-5">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <MobileNav active="lesson" />
            <Link href="/home" className="text-mutink hover:text-ink shrink-0" aria-label="返回工作台">←</Link>
            <span className="font-bold text-ink truncate">教案 · {plan.title}</span>
            <span className="px-2 py-0.5 rounded-full bg-sky/20 text-sky text-xs shrink-0">数学</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <EditorActions variant="lesson" />
          </div>
        </header>
      }
    >
      <div className="flex-1 flex min-h-0 app-scroll">
        {/* 左侧大纲 */}
        <aside className="w-56 shrink-0 border-r border-line bg-white p-4 overflow-auto hidden md:block app-scroll">
          <div className="text-xs text-mutink mb-3">教案大纲</div>
          <div className="flex flex-col gap-1">
            {outline.map((o, i) => (
              <a
                key={o.key}
                href={`#${o.key}`}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                  i === 0 ? 'bg-story/20 text-ink font-semibold' : 'text-subink hover:bg-cream'
                }`}
              >
                {o.label}
              </a>
            ))}
          </div>
        </aside>

        {/* 中间文档 */}
        <main className="flex-1 overflow-auto px-4 sm:px-8 py-6 flex justify-center app-scroll">
          <article className="w-full max-w-3xl bg-white rounded-2xl border border-line shadow-card p-6 sm:p-10">
            <div className="mb-6">
              <div className="text-mutink text-xs">{plan.grade} · {plan.unit} · 第 1 课时</div>
              <h1 className="text-2xl font-bold text-ink mt-1">{plan.title}</h1>
              <div className="text-subink text-xs mt-1">{plan.standard} · {plan.subject} · {plan.teacher}</div>
            </div>

            {plan.sections.map((sec) => (
              <section key={sec.key} id={sec.key} className="mb-7 scroll-mt-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-1 h-4 rounded bg-coral" />
                  <h2 className="text-lg font-bold text-ink">{sec.title}</h2>
                </div>
                <div
                  className={`${
                    sec.board ? 'bg-story/15 rounded-xl p-4' : ''
                  }`}
                >
                  {sec.items.map((it, k) => (
                    <p key={k} className="text-subink text-sm leading-7">
                      {it}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </article>
        </main>

        {/* 右侧 AI 面板 */}
        <AiPanel
          context={{ id: 'lp-math-decimal', title: plan.title, subject: plan.subject, grade: plan.grade, kind: 'lesson' }}
          suggestion="已依据课标生成教学重难点，是否继续扩充『教学过程』？"
          actions={[
            { label: '生成随堂练习题', action: 'practice-questions' },
            { label: '扩充教学目标', action: 'expand-objectives' },
            { label: '分层作业设计', action: 'homework-tiers', primary: true },
          ]}
        />
      </div>
    </AppShell>
  );
}
