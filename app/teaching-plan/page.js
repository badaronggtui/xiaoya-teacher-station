import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getTeachingPlans } from '@/lib/store';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';

export default async function TeachingPlanPage() {
  const user = await getSession();
  if (!user) redirect('/login');

  const all = await getTeachingPlans();
  // 按学期分组
  const byTerm = {};
  for (const t of all) {
    byTerm[t.term] = byTerm[t.term] || [];
    byTerm[t.term].push(t);
  }
  const terms = Object.entries(byTerm).map(([term, units]) => ({ term, units }));

  return (
    <div className="flex h-screen overflow-hidden bg-cream">
      <Sidebar active="plan" />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar user={user} title="教学计划" />
        <main className="flex-1 overflow-auto p-8">
          <p className="text-mutink mb-6">按学期 / 单元排布你的教学节奏。</p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {terms.map((t) => {
              const total = t.units.reduce((s, u) => s + u.lessons, 0);
              return (
                <div key={t.term} className="bg-white border border-line rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="font-bold text-ink">{t.term}</div>
                    <span className="text-xs text-mutink">共 {total} 课时</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {t.units.map((u) => (
                      <div key={u.id} className="flex items-center justify-between px-4 py-3 rounded-xl bg-cream border border-line">
                        <span className="text-subink text-sm">{u.unit}</span>
                        <span className="text-mutink text-xs">{u.lessons} 课时</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-mutink text-xs mt-6">教学计划编排为演示骨架，后续可对接课时与课标自动排布。</p>
        </main>
      </div>
    </div>
  );
}
