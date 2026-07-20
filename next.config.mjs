/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 本沙箱内 next dev 清理 .next 时会触发 safe-delete 守卫导致启动失败；
  // 指向独立构建目录可避免删除旧产物，正常环境可移除该行。
  distDir: '.next-dev',
  images: {
    // 现代格式优先，自动为支持的浏览器提供 AVIF/WebP，降低图片体积与 LCP。
    formats: ['image/avif', 'image/webp'],
    // 接真实图床/CDN 时在此声明允许的主机；演示阶段放开 https 任意域。
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
    // 若使用 SVG 占位/图标资源，需显式允许（默认 next/image 拒绝 SVG）。
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
