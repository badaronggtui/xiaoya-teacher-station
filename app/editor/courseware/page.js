import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getCourseware } from '@/lib/store';
import Sidebar from '@/components/Sidebar';
import CoursewareEditor from '@/components/CoursewareEditor';
import Link from 'next/link';

export default async function CoursewarePage() {
  const user = await getSession();
  if (!user) redirect('/login');

  const cw = await getCourseware('cw-math-decimal');

  return (
    <div className="flex h-screen overflow-hidden bg-cream">
      <Sidebar active="courseware" />
      <div className="flex-1 flex flex-col min-w-0">
        {/* 顶栏 */}
        <header className="h-14 shrink-0 border-b border-line bg-white flex items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <Link href="/home" className="text-mutink hover:text-ink">←</Link>
            <span className="font-bold text-ink">课件 · {cw.title}</span>
            <span className="px-2 py-0.5 rounded-full bg-sky/20 text-sky text-xs">数学</span>
          </div>
          <div className="flex items-center gap-2">
            <button className="h-9 px-4 rounded-full border border-line bg-white text-sm text-ink">预览</button>
            <a
              href={`/api/export/html?id=${cw.id}`}
              className="h-9 px-4 rounded-full bg-story text-ink font-semibold text-sm flex items-center"
            >
              导出 HTML
            </a>
            <button className="h-9 px-4 rounded-full border border-line bg-white text-sm text-ink">分享</button>
          </div>
        </header>

        <CoursewareEditor cw={cw} />
      </div>
    </div>
  );
}
