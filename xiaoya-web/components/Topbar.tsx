import Link from "next/link";
import Avatar from "./Avatar";

type TopbarProps = {
  title: string;
};

export default function Topbar({ title }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-surface border-b border-border">
      <div className="mx-auto flex h-full max-w-canvas items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex h-9 w-9 items-center justify-center rounded-btn bg-sage font-display text-lg font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            aria-label="返回工作台"
          >
            芽
          </Link>
          <h1 className="text-lg font-medium text-ink">{title}</h1>
        </div>
        <Link
          href="/profile"
          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          aria-label="个人中心"
        >
          <Avatar name="巴老师" size={40} />
        </Link>
      </div>
    </header>
  );
}
