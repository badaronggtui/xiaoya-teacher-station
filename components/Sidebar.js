import Link from 'next/link';

const NAV = [
  { key: 'home', label: '工作台', href: '/home', icon: '🏠' },
  { key: 'plan', label: '教学计划', href: '/teaching-plan', icon: '🗓️' },
  { key: 'lesson', label: '教案', href: '/editor/lesson-plan', icon: '📝' },
  { key: 'courseware', label: '课件PPT', href: '/editor/courseware', icon: '📊' },
  { key: 'class', label: '班级学情', href: '/class-analytics', icon: '📈' },
  { key: 'resource', label: '资源中心', href: '/resource-center', icon: '📚' },
  { key: 'settings', label: '设置', href: '#', icon: '⚙️' },
];

export default function Sidebar({ active = 'home' }) {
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
              href={n.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                isActive ? 'bg-story/20 text-ink font-semibold' : 'text-subink hover:bg-cream'
              }`}
            >
              <span className="text-base">{n.icon}</span>
              {n.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto px-5 text-xs text-mutink">v0.1 · 演示版</div>
    </aside>
  );
}
