/** 骨架屏基础组件（服务端安全，无客户端逻辑）。 */
export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-line/60 ${className}`} aria-hidden="true" />;
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={`h-3 ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
      ))}
    </div>
  );
}

export function SkeletonCard({ className = '' }) {
  return (
    <div className={`bg-white border border-line rounded-2xl p-5 ${className}`}>
      <Skeleton className="h-4 w-1/2 mb-4" />
      <SkeletonText lines={3} />
    </div>
  );
}
