import Sidebar from './Sidebar';
import TopBar from './TopBar';

/**
 * 全站响应式外壳（服务端组件，可被子组件复用）。
 *
 * 布局：
 *   [桌面] 固定左侧 Sidebar（≥ md 显示）
 *          + 右侧内容列：TopBar（或自定义 header）+ 可滚动内容区
 *   [移动] Sidebar 收起为抽屉，由 TopBar / 自定义 header 中的汉堡键唤起
 *
 * Props:
 *   - active: 侧边栏高亮 key
 *   - user:   当前用户（传给 TopBar 头像）
 *   - title:  默认 TopBar 标题
 *   - header: 可选 ReactNode，存在时替代默认 TopBar（编辑器页的自定义顶栏）
 *   - children: 内容区（页面自行提供 <main> 等滚动容器）
 */
export default function AppShell({ active, user, title, header, children }) {
  return (
    <div className="flex h-screen overflow-hidden bg-cream">
      {/* 桌面端静态侧边栏 */}
      <div className="hidden md:flex">
        <Sidebar active={active} />
      </div>

      {/* 内容列 */}
      <div className="flex-1 flex flex-col min-w-0">
        {header ?? <TopBar user={user} title={title} active={active} />}
        <div className="flex-1 min-h-0 flex flex-col animate-fade-in">{children}</div>
      </div>
    </div>
  );
}
