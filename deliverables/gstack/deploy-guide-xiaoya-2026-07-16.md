# 小学教师智能体工作站 · 正式部署手册（Vercel）

**日期**：2026-07-16
**场景**：QA测试+发布 / 上线前检查
**参与成员**：质量门神（gstack-qa-lead，部署就绪度评估 + Prisma→PostgreSQL 迁移）

---

## 📌 TL;DR
- 工程已 100% 具备 Vercel 部署条件：构建脚本、忽略规则、Build Command、数据库迁移全部就绪
- 本机已 commit 到 `master`（最新 `712e62f`），只差推送到 GitHub
- **你只需做两件"凭证类"操作**：① 本机运行 `deploy.ps1` 输一次 GitHub PAT 完成 push ② 去 Vercel 网页用 GitHub 登录点一次 Deploy
- 沙箱（本会话后端）无交互终端、无 GitHub/Vercel 凭证，故无法代你完成 push 与 Vercel 登录

---

## 🎯 当前仓库状态
| 项目 | 状态 |
|------|------|
| 本地分支 | `master` |
| 远程 origin | `https://github.com/badaronggtui/xiaoya-teacher-station.git`（已加） |
| 待推送 commit | `712e62f`（vercel.json + deploy.ps1）、`ccaded2`（Postgres 迁移）、`74651fd`（init） |
| Prisma | provider 已为 `postgresql`，无 `@db.*` 标注，`prisma validate` 通过 |
| Build Command | 已固化在 `vercel.json`：`prisma generate && next build` |

---

## ✅ 行动清单（你侧，按序执行）

### 第一步：推送代码到 GitHub（约 1 分钟）
1. 在本机**图形界面 PowerShell**（不是工作区沙箱）中运行：
   ```powershell
   & "C:\Users\Administrator\WorkBuddy\教育AI\deploy.ps1"
   ```
2. 弹出 Git 凭据窗口时：
   - 用户名：`badaronggtui`
   - 密码：你的 **Personal Access Token**（GitHub 网页密码不行）
   - 没有 Token？去 https://github.com/settings/tokens → Generate new token (classic) → 勾 `repo` → 复制
3. 看到 `✅ 推送成功` 即完成。仓库地址：https://github.com/badaronggtui/xiaoya-teacher-station

### 第二步：Vercel 一键部署（约 2 分钟）
1. 打开 https://vercel.com → 用 **GitHub 账号登录**
2. **Add New → Project** → 导入 `xiaoya-teacher-station`
3. Framework 自动识别为 **Next.js**；**Build Command 已自动读取 `vercel.json`，无需改动**
4. **Environment Variables** 添加：
   - `DATABASE_URL` = 见第三步建好数据库后复制的连接串
   - `OPENAI_API_KEY` = 可选（留空则 AI 备课降级为模板）
   - `WECHAT_APPID` / `WECHAT_SECRET` / `WECHAT_REDIRECT_URI` = 可选（留空回退模拟登录）
5. 点击 **Deploy**，约 1–2 分钟，拿到 `*.vercel.app` 域名

### 第三步：建 Postgres 数据库（二选一）
- **Vercel 内置（推荐）**：Vercel 控制台 → Storage → Create → Postgres → 创建后 `DATABASE_URL` **自动注入**项目环境变量
- **Neon（免费）**：neon.tech 建库 → 复制连接串 → 回填到 Vercel 的 `DATABASE_URL`
- 建好后执行一次表结构同步（本地或 Vercel 的 Deploy 后）：
  ```bash
  npx prisma db push
  ```

---

## ⚠️ 已知局限 / 注意事项
- **本机 `.env` 仍是 SQLite 串**：你若要在本地跑 `npm run dev`，需把本地 `.env` 的 `DATABASE_URL` 改成 postgres 串（如 Neon dev 分支），否则报 P1012。部署不受影响（Vercel 用环境变量）。
- **Vercel serverless 文件系统临时**：故已迁移到 Postgres 以持久化数据。
- **沙箱无凭证**：push 与 Vercel 登录必须由你本机交互完成，无法在本会话代跑。
- 若 `deploy.ps1` 弹窗不出现或失败，可改用 GitHub Desktop 登录一次（缓存凭证），再在 PowerShell 跑 `git push -u origin master`。

---

> 本手册由软件工坊 AI 协作生成，关键决策请由工程负责人复核。
