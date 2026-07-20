# 小学教师智能体工作站 · xiaoya-teacher-station

> 面向中小学教师的 AI 智能体工作台：备课、学情分析、作业批改、教案与资源管理一体化。

## 技术栈

- **前端框架**：Next.js 14（App Router）+ React 18
- **样式**：Tailwind CSS 3 + PostCSS
- **数据层**：Prisma 5 + SQLite（本地 `prisma/dev.db`）
- **部署**：Vercel（`vercel.json` 已配置），含本地 `deploy.ps1` 部署脚本

## 功能模块（`app/`）

| 模块 | 说明 |
|------|------|
| `ai-lesson` | AI 备课：基于课文 / 知识点生成教案与课堂活动 |
| `teaching-plan` | 教案中心：教案的创建、管理与导出 |
| `class-analytics` | 班级学情分析：测验数据挖掘、薄弱点 TOP、分层建议 |
| `grading` | 作业批改：AI 评分、亮点 / 待改进、评语生成 |
| `resource-center` | 资源中心：课件、知识库、教研共享 |
| `editor` | 富文本编辑器（含 AI 辅助面板） |
| `home` / `login` | 首页与登录 |
| `api` | 后端接口（Next.js Route Handlers） |
| `coming-soon` | 即将上线占位页 |

## 教育 AI 单文件原型（`deliverables/gstack/`）

为快速验证产品形态，仓库内附带一套**自包含的单文件 HTML 原型** `design-to-code-full-app.html`，无需构建即可在浏览器打开演示，涵盖：

- 智能体对话流式引擎（思考态 + 意图识别 + 结构化产出）
- 提示词库（备课 / 批改 / 学情 / 课件 / 班级 / 口语 分类模板 + 自定义收藏）
- 附件上传 / 拍照识图 / 语音输入 / 知识库引用
- 真实大模型切换架构（见 `llm-proxy-example.js`，启用 `LLM_REAL` 后接入 OpenAI / DeepSeek / 通义 / Kimi / Claude）

> 该原型用于产品演示与需求对齐，生产实现以 `app/` 下的 Next.js 代码为准。

## 快速开始

```bash
npm install
npx prisma generate      # 生成 Prisma Client
npx prisma db push       # 如本地无库，初始化 SQLite（prisma/dev.db）
npm run dev              # 本地开发 http://localhost:3000
```

构建与生产运行：

```bash
npm run build && npm run start
```

## 部署

- **Vercel**：仓库已含 `vercel.json`，直接关联仓库即可自动部署。
- **本地 / 自有服务器**：使用根目录 `deploy.ps1`（Windows）完成构建与启动。

## 分支策略

- `master`：稳定主分支，建议开启分支保护，仅通过审核后合入。
- `dev`：日常开发分支，新功能先在 `dev` 提交，再合入 `master`。

## 安全说明

`.gitignore` 已排除 `cookies.txt`、`.cache/`、`__health_tmp2.txt` 等敏感 / 临时文件，请勿将其提交入库。

---

© 小学教师智能体工作站
