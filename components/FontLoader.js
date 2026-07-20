'use client';

/**
 * 字体非阻塞加载（客户端组件）。
 * 以 media="print" 加载 Google Fonts 样式表 → 不阻塞首屏渲染（render-blocking CSS 消除，压低 LCP）；
 * 加载完成后通过 onLoad 把 media 切回 'all' 应用字体。无 JS 时有 <noscript> 降级，
 * 且 globals.css 已配置 system-ui 等 fallback 字体栈，断网/慢网也不影响可读性与布局。
 */
const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700&display=swap';

export default function FontLoader() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href={FONT_HREF}
        media="print"
        onLoad={(e) => {
          e.currentTarget.media = 'all';
        }}
      />
      <noscript>
        <link rel="stylesheet" href={FONT_HREF} />
      </noscript>
    </>
  );
}
