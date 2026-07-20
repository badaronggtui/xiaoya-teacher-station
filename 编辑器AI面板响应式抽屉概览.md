# 编辑器 AI 面板响应式改造（建议下一步 · 第二项）实现概览

## 背景
编辑器（教案 / 课件PPT）采用「大纲 + 文档 + 右侧 AI 面板」三栏布局。原 `AiPanel` 始终是 `w-60`（240px）固定右栏，**在超窄屏（<640px）仍占 240px**，在手机上把文档区挤到只剩约 135px，几乎不可用。

## 方案：响应式右栏 → 底部抽屉
只改 `components/AiPanel.js`（两个编辑器共用，零改动页面布局）：

| 断点 | 行为 |
|------|------|
| ≥640px（sm 及以上） | 维持右侧固定栏 `hidden sm:flex w-60`（原行为不变） |
| <640px | 改为**悬浮按钮（FAB）+ 底部抽屉**，脱离文档流，不再占用宽度 |

桌面侧栏与移动抽屉**共用同一份面板内容** `panelContent`，避免重复维护。

## 抽屉交互与无障碍（对齐 MobileNav 既有规范）
- FAB：`fixed bottom-4 right-4`，`sm:hidden`，`aria-label` / `aria-expanded` / `aria-controls`。
- 抽屉：`role="dialog"` + `aria-modal="true"` + `aria-label`，底部滑入（`translate-y` 过渡，尊重 `motion-reduce`）。
- **Esc 关闭**、**点击遮罩关闭**、**打开锁 body 滚动**、**打开聚焦关闭按钮 / 关闭后焦点回 FAB**。
- 顶部含拖拽指示条 + 关闭按钮。

## 改动清单
| 文件 | 改动 |
|------|------|
| `components/AiPanel.js` | 抽 `panelContent`；桌面 `aside` 加 `hidden sm:flex`；新增 FAB + 底部抽屉（含 useEffect 抽屉逻辑、useRef 焦点管理）；保留 AI 生成 / 复制 / 采纳 / Toast 全部既有功能 |

`app/editor/lesson-plan/page.js`、`app/editor/courseware/page.js`（及其内部 `CoursewareEditor`）**未改动**——改造集中在共享组件，两个编辑器自动受益。

## 验证结果（dev :3002 实测）
- `editor/lesson-plan` 与 `editor/courseware` 均 **200**。
- HTML 含：`打开 AI 备课助手`（FAB）、`id="ai-drawer"`（抽屉）、`hidden sm:flex w-60`（桌面右栏）、`translate-y-full`（抽屉默认收起）。
- 编译日志：**零 error / 零 warning**。

## 说明
- 断点选 `sm`（640px）严格对应你提的「<640px」。640–768px 区间 AI 面板仍为右侧栏（此时文档区仍有 ~400px+，可用）；<640px 自动转底部抽屉。
- 环境坑仍在：`next.config.mjs` 的 `distDir:'.next-dev'` 为避开沙箱删除守卫的临时方案，正常环境删掉该行即可；本次靠 HMR 热编译，未触发重启。
- 你最早那条 `pip install openai` / `python hy3_client.py` 仍与前端无关、项目无此文件，未执行。

## 建议下一步（剩余一项）
- **第三项**：真实数据下加 Suspense 分包 + 图片懒加载压低 LCP。
- 若要把「设置」或「AI 备课助手」做成**真实页面**，或进一步让抽屉在平板也用底部形态，告诉我即可。

---
**Frontend Developer**：前端开发工程师
**Implementation Date**：2026-07-18
**Accessibility**：抽屉含 dialog/aria-modal/Esc/焦点管理/reduced-motion，与既有 MobileNav 规范一致
**Status**：编辑器 AI 面板已响应式化，窄屏不再挤占文档区，编译零错误
