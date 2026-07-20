import Link from 'next/link';
import MobileNav from './MobileNav';

export default function TopBar({ user, title, active }) {
  return (
    <header className="h-16 shrink-0 border-b border-line bg-white flex items-center justify-between px-3 sm:px-6">
      <div className="flex items-center gap-1 sm:gap-3 min-w-0">
        <MobileNav active={active} />
        {title && <h1 className="text-lg font-bold text-ink truncate">{title}</h1>}
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <div className="hidden sm:flex items-center bg-cream rounded-full px-4 h-9 w-64 border border-line">
          <span className="text-mutink text-sm" aria-hidden="true">🔍</span>
          <input
            type="search"
            placeholder="搜索学科 / 教案 / 课件"
            aria-label="搜索学科、教案或课件"
            className="bg-transparent outline-none text-sm text-ink ml-2 w-full"
          />
        </div>
        <Link
          href="/editor/lesson-plan"
          className="h-9 px-4 rounded-full bg-story text-ink font-semibold text-sm flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
        >
          + 新建
        </Link>
        <div
          className="w-9 h-9 rounded-full bg-story/30 text-ink flex items-center justify-center font-bold text-sm shrink-0"
          aria-hidden="true"
        >
          {user?.avatar || '师'}
        </div>
      </div>
    </header>
  );
}
