'use client';

import { useEffect, useRef, useState } from 'react';
import Sidebar from './Sidebar';

/**
 * 移动端导航：汉堡按钮（仅 < md 显示）+ 左侧滑出抽屉。
 * 抽屉内复用 Sidebar，自带无障碍与过渡。
 * - Esc 关闭
 * - 点击遮罩关闭
 * - 打开时锁定 body 滚动、聚焦关闭按钮；关闭后焦点回到汉堡键
 * - 尊重 prefers-reduced-motion
 */
export default function MobileNav({ active }) {
  const [open, setOpen] = useState(false);
  const closeBtnRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // 打开后把焦点放到抽屉内的关闭按钮
    closeBtnRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="打开导航菜单"
        aria-expanded={open}
        aria-controls="mobile-sidebar"
        className="md:hidden w-9 h-9 -ml-1 rounded-xl flex items-center justify-center text-ink hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-story"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
        </svg>
      </button>

      <div
        className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`}
        aria-hidden={!open}
      >
        {/* 遮罩 */}
        <div
          onClick={close}
          className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* 抽屉面板 */}
        <div
          id="mobile-sidebar"
          role="dialog"
          aria-modal="true"
          aria-label="导航菜单"
          className={`absolute inset-y-0 left-0 w-60 max-w-[82vw] bg-white shadow-soft transition-transform duration-300 motion-reduce:transition-none ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <button
            ref={closeBtnRef}
            type="button"
            onClick={close}
            aria-label="关闭导航菜单"
            className="absolute top-3 right-3 z-10 w-8 h-8 rounded-lg flex items-center justify-center text-mutink hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-story"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
          <Sidebar active={active} onNavigate={close} />
        </div>
      </div>
    </>
  );
}
