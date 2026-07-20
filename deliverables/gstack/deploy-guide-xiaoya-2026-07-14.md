# 小学教师智能体工作站 - 上线部署指南

**日期**：2026-07-14
**项目路径**：`c:/Users/Administrator/WorkBuddy/教育AI`
**Git 提交**：`74651fd` — "init: 小学教师智能体工作站 xiaoya-teacher-station"

---

## 前置条件

1. 注册 [GitHub](https://github.com/signup) 账号
2. 注册 [Vercel](https://vercel.com/signup) 账号（推荐用 GitHub 账号直接登录）
3. 如需 AI 备课功能：准备一个 OpenAI API Key

---

## 第一步：推送到 GitHub

```bash
cd "c:/Users/Administrator/WorkBuddy/教育AI"

# 将 master 分支重命名为 main（推荐）
git branch -m master main

# 在 GitHub 网页上创建一个新仓库（不要勾选任何初始化选项）
# 仓库名称建议：xiaoya-teacher-station

# 关联远程仓库（将 YOUR_USERNAME 替换为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/xiaoya-teacher-station.git

# 推送代码
git push -u origin main
```

---

## 第二步：Vercel 一键部署

### 方式 A：通过网页（最简单）

1. 登录 [vercel.com](https://vercel.com)
2. 点击 **Add New → Project**
3. 选择刚创建的 `xiaoya-teacher-station` 仓库
4. 框架会自动识别为 **Next.js**
5. 在 **Environment Variables** 中添加环境变量：

| 变量名 | 说明 | 是否必填 |
|--------|------|---------|
| `OPENAI_API_KEY` | OpenAI API Key（用于 AI 备课） | 可选（无 Key 自动降级模板） |
| `DATABASE_URL` | 数据库连接串 | ⚠️ 见下方说明 |
| `WECHAT_APPID` | 微信开放平台 AppID | 可选 |
| `WECHAT_SECRET` | 微信开放平台 Secret | 可选 |

6. 点击 **Deploy**，等待部署完成（约 1-2 分钟）

### 方式 B：通过 CLI

```bash
# 安装 Vercel CLI
npm install -g vercel

# 登录 Vercel（会打开浏览器）
vercel login

# 部署（在项目目录下执行）
cd "c:/Users/Administrator/WorkBuddy/教育AI"
vercel --prod
```

---

## ⚠️ 数据库注意事项

当前项目使用 **SQLite**（本地文件数据库），SQLite **不支持在 Vercel 无服务器环境运行**。

**你需要做以下操作之一：**

### 方案 A：切换到 Vercel Postgres（推荐，免费）

1. 在 Vercel Dashboard → Storage → Create → **Vercel Postgres**
2. 复制连接串
3. 修改 `prisma/schema.prisma` 中的 `provider`：

```prisma
// 把这一行：
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

// 改为：
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

4. 在 Vercel 环境变量中设置 `DATABASE_URL` 为 Postgres 连接串
5. 部署后运行迁移：`npx prisma db push`

### 方案 B：使用 Turso（SQLite 兼容的托管服务）

[Turso](https://turso.tech/) 提供托管的 SQLite，兼容 Vercel 环境。

---

## 第三步：验证部署

部署成功后 Vercel 会提供一个 `https://xiaoya-teacher-station.vercel.app` 域名。

### 功能验证清单

- [ ] 访问首页 → 自动跳转登录页
- [ ] 点击「微信授权登录（模拟）」→ 进入工作台
- [ ] 手机号登录 → 输入任意手机号，验证码回显
- [ ] 工作台首页 → 加载正常
- [ ] AI 备课 → 能进入编辑页面
- [ ] 课件编辑器 / 教案编辑器 → 加载正常
- [ ] 资源中心 → 列表与详情加载正常
- [ ] 班级管理 → 学生列表加载正常

---

## 可选：自定义域名

在 Vercel Dashboard → Project → Settings → Domains 中添加你的域名，并在 DNS 中添加 CNAME 记录指向 `cname.vercel-dns.com`。

---

## 后续迭代方向

1. **同步 Ardot 设计稿到代码**：当前工程界面为早期版本，Ardot `703525700900330` 文件中有 17 屏完整 sage-teal 设计稿可以落地
2. **对接真实微信登录**：在微信开放平台注册「网站应用」，配置回调域名为 Vercel 域名
3. **手机号登录生产化**：对接短信网关服务
4. **接入真实 AI 模型**：配置 OpenAI Key 或接入国产大模型 API

---

> 📄 本指南由软件工坊 AI 生成，关键操作请由工程负责人复核。
