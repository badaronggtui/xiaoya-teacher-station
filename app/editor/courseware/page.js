import { redirect } from 'next/navigation';
import dynamic from 'next/dynamic';
import { getSession } from '@/lib/auth';
import { getCourseware } from '@/lib/store';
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
const CoursewareEditor = dynamic(() => import('@/components/CoursewareEditor'), {
  ssr: true,
  loading: () => (
    <div className="flex-1 flex min-h-0" aria-hidden="true">
      <div className="w-52 shrink-0 border-r border-line bg-white p-4 hidden md:block" />
      <div className="flex-1 bg-cream p-8 flex justify-center">
        <div className="w-full max-w-3xl aspect-[4/3] bg-white rounded-2xl border border-line" />
      </div>
      <div className="w-60 shrink-0 border-l border-line bg-white p-5 hidden sm:flex" />
    </div>
  ),
});

export default async function CoursewarePage() {
  const user = await getSession();
  if (!user) redirect('/login');

  const cw = await getCourseware('cw-math-decimal');

  return (
    <AppShell
      active="courseware"
      user={user}
      header={
        <header className="h-14 shrink-0 border-b border-line bg-white flex items-center justify-between px-3 sm:px-5">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <MobileNav active="courseware" />
            <Link href="/home" className="text-mutink hover:text-ink shrink-0" aria-label="返回工作台">←</Link>
            <span className="font-bold text-ink truncate">课件 · {cw.title}</span>
            <span className="px-2 py-0.5 rounded-full bg-sky/20 text-sky text-xs shrink-0">数学</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <EditorActions variant="courseware" cwId={cw.id} />
          </div>
        </header>
      }
    >
      <CoursewareEditor cw={cw} />
    </AppShell>
  );
}
