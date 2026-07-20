import Link from 'next/link';

const NAV = [
  { key: 'home', label: '工作台', href: '/home', icon: '🏠' },
  { key: 'plan', label: '教学计划', href: '/teaching-plan', icon: '🗓️' },
  { key: 'lesson', label: '教案', href: '/editor/lesson-plan', icon: '📝' },
  { key: 'courseware', label: '课件PPT', href: '/editor/courseware', icon: '📊' },
  { key: 'ai-lesson', label: 'AI备课', href: '/ai-lesson', icon: '🤖' },
  { key: 'grading', label: '智能批改', href: '/grading', icon: '✍️' },
  { key: 'class', label: '班级学情', href: '/class-analytics', icon: '📈' },
  { key: 'resource', label: '资源中心', href: '/resource-center', icon: '📚' },
  { key: 'settings', label: '设置', icon: '⚙️', soon: true, feature: '设置' },
];

export default function Sidebar({ active = 'home', onNavigate }) {
  return (
    <aside className="w-60 shrink-0 h-full bg-white border-r border-line flex flex-col py-5">
      <div className="flex items-center gap-2 px-5 mb-7">
        <div className="w-9 h-9 rounded-xl bg-story flex items-center justify-center text-ink font-bold">芽</div>
        <span className="font-bold text-ink text-lg">小芽教师</span>
      </div>
      <nav className="flex flex-col gap-1 px-3">
        {NAV.map((n) => {
          const isActive = n.key === active;
          return (
            <Link
              key={n.key}
              href={n.href ?? `/coming-soon?feature=${encodeURIComponent(n.feature || n.label)}`}
              onClick={onNavigate}
              aria-current={isActive ? 'page' : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-story focus-visible:ring-inset ${
                isActive ? 'bg-story/20 text-ink font-semibold' : 'text-subink hover:bg-cream'
              }`}
            >
              <span className="text-base" aria-hidden="true">{n.icon}</span>
              {n.label}
              {n.soon && (
                <span className="ml-auto text-[10px] leading-none px-1.5 py-0.5 rounded-full bg-black/5 text-subink">
                  即将上线
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto px-5 text-xs text-mutink">v0.1 · 演示版</div>
    </aside>
  );
}
