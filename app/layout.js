import './globals.css';
import ToastProvider from '@/components/ui/ToastProvider';
import FontLoader from '@/components/FontLoader';

export const metadata = {
  title: '小芽教师 · 智能体工作站',
  description: '小学教师网页版智能体工作站：微信登录、学科、教学计划、教案、课件PPT、可导出HTML',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <head>
        {/* 非阻塞字体加载：消除 render-blocking CSS，压低 LCP */}
        <FontLoader />
      </head>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
