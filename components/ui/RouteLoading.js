import AppShell from '@/components/AppShell';
import { Skeleton, SkeletonCard, SkeletonText } from './Skeleton';

/**
 * 路由级加载态：复用 AppShell（保持侧边栏与顶栏骨架），内容区用骨架占位。
 * 在对应 app/<route>/loading.js 中调用，导航/首屏加载时显示，体验连贯。
 */
export default function RouteLoading({ active, variant = 'dashboard' }) {
  return (
    <AppShell
      active={active}
      header={<div className="h-14 sm:h-16 shrink-0 border-b border-line bg-white" />}
    >
      <main className="flex-1 overflow-auto px-4 sm:px-6 lg:px-8 py-6">
        {variant === 'dashboard' && <DashboardSkeleton />}
        {variant === 'list' && <ListSkeleton />}
        {variant === 'grid' && <GridSkeleton />}
        {variant === 'editor' && <EditorSkeleton />}
      </main>
    </AppShell>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <Skeleton className="h-7 w-48 mb-2" />
      <Skeleton className="h-4 w-64 mb-6" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-5 w-32 mb-3" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </>
  );
}

function ListSkeleton() {
  return (
    <>
      <Skeleton className="h-4 w-72 mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="bg-white border border-line rounded-2xl p-6">
            <Skeleton className="h-5 w-40 mb-4" />
            <div className="flex flex-col gap-2">
              {Array.from({ length: 3 }).map((_, k) => (
                <Skeleton key={k} className="h-12 rounded-xl" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function GridSkeleton() {
  return (
    <>
      <div className="flex gap-3 mb-6">
        <Skeleton className="h-10 w-72 rounded-full" />
        <Skeleton className="h-9 w-20 rounded-full" />
        <Skeleton className="h-9 w-20 rounded-full" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </>
  );
}

function EditorSkeleton() {
  return (
    <div className="flex-1 flex min-h-0">
      <aside className="w-56 shrink-0 border-r border-line bg-white p-4 hidden md:block">
        <Skeleton className="h-4 w-20 mb-3" />
        <div className="flex flex-col gap-1">
          {Array.from({ length: 5 }).map((_, k) => (
            <Skeleton key={k} className="h-9 rounded-lg" />
          ))}
        </div>
      </aside>
      <div className="flex-1 px-4 sm:px-8 py-6 flex justify-center">
        <div className="w-full max-w-3xl bg-white rounded-2xl border border-line shadow-card p-6 sm:p-10">
          <Skeleton className="h-4 w-40 mb-3" />
          <Skeleton className="h-7 w-2/3 mb-6" />
          <SkeletonText lines={6} />
        </div>
      </div>
      <aside className="w-60 shrink-0 border-l border-line bg-white p-5 hidden lg:block">
        <Skeleton className="h-6 w-32 mb-4" />
        <div className="flex flex-col gap-2">
          {Array.from({ length: 3 }).map((_, k) => (
            <Skeleton key={k} className="h-11 rounded-xl" />
          ))}
        </div>
      </aside>
    </div>
  );
}
