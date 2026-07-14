import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';

const DIST = [
  { label: '90-100', count: 12, pct: 40 },
  { label: '80-89', count: 9, pct: 30 },
  { label: '70-79', count: 6, pct: 20 },
  { label: '60-69', count: 3, pct: 10 },
  { label: '<60', count: 0, pct: 0 },
];

const MASTERY = [
  { name: '小数的意义', pct: 82 },
  { name: '小数读写', pct: 75 },
  { name: '单位换算', pct: 63 },
  { name: '解决问题', pct: 58 },
];

const RECENT = [
  { date: '07-10', name: '第一单元测试', avg: 84, cls: '四年级 3 班' },
  { date: '06-28', name: '期末模拟', avg: 79, cls: '四年级 3 班' },
  { date: '06-15', name: '月度闯关', avg: 88, cls: '四年级 3 班' },
];

export default async function ClassAnalyticsPage() {
  const user = await getSession();
  if (!user) redirect('/login');

  return (
    <div className="flex h-screen overflow-hidden bg-cream">
      <Sidebar active="class" />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar user={user} title="班级学情" />
        <main className="flex-1 overflow-auto p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* 分数分布 */}
            <section className="lg:col-span-2 bg-white border border-line rounded-2xl p-6">
              <h3 className="font-bold text-ink mb-5">成绩分布 · 第一单元</h3>
              <div className="flex items-end gap-4 h-48">
                {DIST.map((d) => (
                  <div key={d.label} className="flex-1 flex flex-col items-center gap-2">
                    <div className="text-xs text-mutink">{d.count}人</div>
                    <div
                      className="w-full rounded-t-lg bg-story"
                      style={{ height: `${Math.max(d.pct * 1.6, 4)}px` }}
                    />
                    <div className="text-xs text-subink">{d.label}</div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-mutink mt-4">优良率 70%，整体掌握良好；「解决问题」是后续补弱重点。</p>
            </section>

            {/* 概览数字 */}
            <section className="flex flex-col gap-4">
              <div className="bg-white border border-line rounded-2xl p-5">
                <div className="text-mutink text-sm">班级平均分</div>
                <div className="text-3xl font-bold text-ink mt-1">83.5</div>
                <div className="text-xs text-story mt-1">较上月 ↑ 2.3</div>
              </div>
              <div className="bg-white border border-line rounded-2xl p-5">
                <div className="text-mutink text-sm">待辅导学生</div>
                <div className="text-3xl font-bold text-ink mt-1">3</div>
                <div className="text-xs text-coral mt-1">需重点关注</div>
              </div>
            </section>

            {/* 知识点掌握度 */}
            <section className="lg:col-span-2 bg-white border border-line rounded-2xl p-6">
              <h3 className="font-bold text-ink mb-5">知识点掌握度</h3>
              <div className="flex flex-col gap-4">
                {MASTERY.map((m) => (
                  <div key={m.name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-subink">{m.name}</span>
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

            {/* 近期测评 */}
            <section className="bg-white border border-line rounded-2xl p-6">
              <h3 className="font-bold text-ink mb-4">近期测评</h3>
              <div className="flex flex-col gap-3">
                {RECENT.map((r) => (
                  <div key={r.date} className="flex items-center justify-between px-4 py-3 rounded-xl bg-cream border border-line">
                    <div>
                      <div className="text-sm text-ink">{r.name}</div>
                      <div className="text-xs text-mutink">{r.date} · {r.cls}</div>
                    </div>
                    <div className="text-lg font-bold text-ink">{r.avg}</div>
                  </div>
                ))}
              </div>
            </section>
          </div>
          <p className="text-mutink text-xs mt-6">班级学情为演示数据，接入学业数据后可按真实成绩动态生成。</p>
        </main>
      </div>
    </div>
  );
}
