import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { getSession } from '@/lib/auth';
import { getSubjects, getLessonPlans } from '@/lib/store';
import AppShell from '@/components/AppShell';
import RouteLoading from '@/components/ui/RouteLoading';
import Link from 'next/link';

export default async function HomePage() {
  // 顶层只取会话：AppShell + 顶栏（含用户名，即 LCP 元素）立即 paint，
  // 不再被下方的数据库查询阻塞。
  const user = await getSession();
  if (!user) redirect('/login');

  return (
    <AppShell active="home" user={user}>
      {/* 数据依赖部分流式渲染：外壳先出，数据到位后填充，压低 LCP */}
      <Suspense fallback={<RouteLoading variant="dashboard" />}>
        <HomeBoard user={user} />
      </Suspense>
    </AppShell>
  );
}

async function HomeBoard({ user }) {
  const subjects = await getSubjects();
  const mine = subjects.filter((s) => user.subjects.includes(s.id));
  const plans = await getLessonPlans();

  const stats = [
    { label: '我的教案', value: plans.length, unit: '份', color: 'bg-story/20' },
    { label: '我的课件', value: 6, unit: '个', color: 'bg-coral/20' },
    { label: '本周计划', value: 3, unit: '节', color: 'bg-sky/20' },
  ];

  const modules = [
    { icon: '🗓️', title: '教学计划', desc: '按学期 / 单元排布', href: '/teaching-plan', color: 'bg-story/20' },
    { icon: '📝', title: '教案', desc: '符合课标可编辑', href: '/editor/lesson-plan', color: 'bg-coral/20' },
    { icon: '📊', title: '课件PPT', desc: '一键生成可导出', href: '/editor/courseware', color: 'bg-sky/20' },
    { icon: '🤖', title: 'AI 备课助手', desc: '一键生成教案+PPT', href: '/ai-lesson', color: 'bg-story/20' },
  ];

  return (
    <main className="flex-1 overflow-auto px-4 sm:px-6 lg:px-8 py-6 app-scroll">
      <h2 className="text-2xl font-bold text-ink mb-1">
        下午好，{user.name} 👋
      </h2>
      <p className="text-mutink mb-6">今天也辛苦啦，来看看待办与灵感。</p>

      {/* 统计卡 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-2xl p-5 ${s.color} border border-line card-hover`}>
            <div className="text-mutink text-sm">{s.label}</div>
            <div className="mt-2 text-3xl font-bold text-ink">
              {s.value}
              <span className="text-base font-normal text-mutink ml-1">{s.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 我的学科 */}
      <section className="mb-8">
        <h3 className="font-bold text-ink mb-3">我的学科</h3>
        <div className="flex flex-wrap gap-2">
          {mine.map((s) => (
            <span key={s.id} className="px-4 py-2 rounded-full bg-white border border-line text-subink text-sm">
              {s.emoji} {s.name}
            </span>
          ))}
        </div>
      </section>

      {/* 智能工作台 */}
      <section>
        <h3 className="font-bold text-ink mb-3">智能工作台</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {modules.map((m) => (
            <Link
              key={m.title}
              href={m.href ?? `/coming-soon?feature=${encodeURIComponent(m.feature || m.title)}`}
              className="rounded-2xl bg-white border border-line p-5 card-hover block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-story"
            >
              <div className={`w-11 h-11 rounded-xl ${m.color} flex items-center justify-center text-xl mb-3`}>
                {m.icon}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-ink">{m.title}</span>
                {m.soon && (
                  <span className="text-[10px] leading-none px-1.5 py-0.5 rounded-full bg-black/5 text-subink">
                    即将上线
                  </span>
                )}
              </div>
              <div className="text-sm text-mutink mt-1">{m.desc}</div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
