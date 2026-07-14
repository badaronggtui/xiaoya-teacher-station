import Link from 'next/link';

export default function TopBar({ user, title }) {
  return (
    <header className="h-16 shrink-0 border-b border-line bg-white flex items-center justify-between px-6">
      <div className="flex items-center gap-3">
        {title && <h1 className="text-lg font-bold text-ink">{title}</h1>}
      </div>
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center bg-cream rounded-full px-4 h-9 w-64 border border-line">
          <span className="text-mutink text-sm">🔍</span>
          <input
            placeholder="搜索学科 / 教案 / 课件"
            className="bg-transparent outline-none text-sm text-ink ml-2 w-full"
          />
        </div>
        <Link
          href="/editor/lesson-plan"
          className="h-9 px-4 rounded-full bg-story text-ink font-semibold text-sm flex items-center"
        >
          + 新建
        </Link>
        <div className="w-9 h-9 rounded-full bg-story/30 text-ink flex items-center justify-center font-bold text-sm">
          {user?.avatar || '师'}
        </div>
      </div>
    </header>
  );
}
