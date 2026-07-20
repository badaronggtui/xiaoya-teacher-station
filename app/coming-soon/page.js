import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import AppShell from '@/components/AppShell';
import Link from 'next/link';

export const metadata = {
  title: '功能开发中 · 小芽教师',
};

export default async function ComingSoonPage({ searchParams }) {
  const user = await getSession();
  if (!user) redirect('/login');

  const feature = searchParams?.feature || '该功能';
  const desc = searchParams?.desc || '我们正在加紧打磨，敬请期待。';

  return (
    <AppShell active="" user={user} title="功能开发中">
      <main className="flex-1 overflow-auto px-4 sm:px-6 lg:px-8 py-6 app-scroll">
        <div className="min-h-full flex items-center justify-center">
          <div className="w-full max-w-md text-center rounded-3xl bg-white border border-line p-8 sm:p-10 card-hover animate-fade-in">
            <div
              className="w-16 h-16 mx-auto rounded-2xl bg-story/20 flex items-center justify-center text-3xl mb-5"
              aria-hidden="true"
            >
              🛠️
            </div>
            <span className="inline-block px-3 py-1 rounded-full bg-story/20 text-xs text-subink mb-4">
              即将上线
            </span>
            <h1 className="text-xl font-bold text-ink">「{feature}」功能开发中</h1>
            <p className="text-mutink text-sm mt-3 leading-7">{desc}</p>
            <Link
              href="/home"
              className="mt-7 inline-flex h-10 px-5 items-center justify-center rounded-full bg-story text-ink font-semibold text-sm hover:brightness-95 active:scale-[0.98] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-story"
            >
              返回工作台
            </Link>
          </div>
        </div>
      </main>
    </AppShell>
  );
}
