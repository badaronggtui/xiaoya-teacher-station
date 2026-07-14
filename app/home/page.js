import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getSubjects, getLessonPlans } from '@/lib/store';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import Link from 'next/link';

export default async function HomePage() {
  const user = await getSession();
  if (!user) redirect('/login');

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
    { icon: '🤖', title: 'AI 备课助手', desc: '随时完善教学', href: '#', color: 'bg-story/20' },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-cream">
      <Sidebar active="home" />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar user={user} />
        <main className="flex-1 overflow-auto p-8">
          <h2 className="text-2xl font-bold text-ink mb-1">
            下午好，{user.name} 👋
          </h2>
          <p className="text-mutink mb-6">今天也辛苦啦，来看看待办与灵感。</p>

          {/* 统计卡 */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {stats.map((s) => (
              <div key={s.label} className={`rounded-2xl p-5 ${s.color} border border-line`}>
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
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {modules.map((m) => (
                <Link
                  key={m.title}
                  href={m.href}
                  className="rounded-2xl bg-white border border-line p-5 hover:shadow-soft transition block"
                >
                  <div className={`w-11 h-11 rounded-xl ${m.color} flex items-center justify-center text-xl mb-3`}>
                    {m.icon}
                  </div>
                  <div className="font-semibold text-ink">{m.title}</div>
                  <div className="text-sm text-mutink mt-1">{m.desc}</div>
                </Link>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
