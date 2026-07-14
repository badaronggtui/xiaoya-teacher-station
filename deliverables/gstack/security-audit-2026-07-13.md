# 小芽教师 Web 应用 · 专项安全审计报告

**日期**：2026-07-13
**场景**：安全审计（微信登录 + 数据库会话 + AI 备课 + 导出 HTML + 二级页）
**参与成员**：🛡️ 安全卫士（gstack-security-officer，OWASP Top 10 + STRIDE）

---

## 📌 TL;DR（执行摘要，3-5 行）
- 整体结论：🔴 **不通过** —— 存在 3 个 P0 阻塞项，须先消除方可发布。
- 阻塞项数量：3（F-01 手机号免验证登录 / F-02 模拟微信登录常驻 / F-08 缺 .gitignore 致密钥泄露）。
- 严重度分布：🔴 3 / 🟠 5 / 🟡 5 / 🟢 2（共 15 条）。
- 核心风险：认证层两根"明线"漏洞可直接账号接管或绕过真实鉴权；密钥与用户库因缺 `.gitignore` 存在"上线即泄露"风险。
- 安心项：导出 HTML 的 XSS 经核实已被 `esc()` 完整覆盖（无 XSS）；SQL 注入因 Prisma 全参数化而通过；SSRF（A10）通过。
- 下一步：先封堵 3 个 P0，再做纵深防御加固（CSPRNG token、Cookie Secure、接口鉴权与限速、安全响应头、审计日志）。

---

## 🎯 核心结论卡片

| 项目 | 内容 |
|------|------|
| Go / No-Go | 🔴 No-Go（3 个 P0 阻塞项未消除） |
| 严重度分布 | 🔴 3 / 🟠 5 / 🟡 5 / 🟢 2（共 15 条） |
| 关键行动项 | 8 条（P0 ×3，P1 ×5，P2 ×5，P3 ×2） |
| 建议负责人 | 全栈工程实现 + 安全官复核验收 |

---

## 1. 各成员核心结论（每位 1 段，别整段复制成员原文）

### 🛡️ 安全卫士（OWASP+STRIDE 审计）
- 核心判断：整条链路"认证层最危险"——手机号登录仅做格式校验、模拟微信登录任何环境可达，二者均构成直接认证绕过 / 账号接管；`.env` 与 SQLite 用户库因缺 `.gitignore` 存在上线即泄露风险。其余集中在会话令牌弱熵、Cookie 缺 `secure`、AI 与导出接口未鉴权、依赖过旧（`next@14.2.5`）、以及缺失安全响应头 / 审计日志 / 限速等纵深防御缺口。
- 关键建议：优先封堵 F-01（接 OTP 或生产禁用该入口）、F-02（`wechatConfigured()` 门控或彻底移除 mock 路由）、F-08（补 `.gitignore`）；随后用 CSPRNG 重写 token/state、为会话与 state Cookie 加 `secure`、给 AI 与导出接口加鉴权与限速、升级 Next 并下发安全响应头、补齐审计日志。

> 本次仅安全卫士上场，未上场成员不列。

---

## 2. 综合审查发现（去重合并后按严重度排序）

| # | 严重度 | 类别 | 位置 | 问题描述 | 建议 | 来源成员 |
|---|--------|------|------|---------|------|---------|
| F-01 | 🔴 P0 | 认证 | `app/api/auth/phone/route.js:15-33` | 手机号登录仅 `/^1\d{10}$/` 格式校验，**无 OTP 所有权证明**；任意号码可直接 `findUserByPhone→createSession` 登录，查无则自动建用户可批量污染 `User` 表，构成认证绕过 / 账号接管。 | 接短信 OTP（下发→服务端校验→`createSession`）；或标记"演示专用"并在生产路由层禁用；加请求限速与"未注册手机号拒绝登录"。 | 安全卫士 |
| F-02 | 🔴 P0 | 认证 | `app/api/auth/mock-wechat/route.js:12-16` | 模拟微信登录 POST 端点**任何环境均可用**，直接 `ensureDemoUser()`（固定 `u_demo_wang` / 13800000000）后 `createSession`；即便已配真实微信，攻击者 `POST /api/auth/mock-wechat` 即可取得合法会话，绕过整套真实鉴权。 | 用 `wechatConfigured()` 门控，仅未配置真实微信时允许；生产构建彻底移除 / 禁用该路由（如顶部 `if (wechatConfigured()) return 403`）。 | 安全卫士 |
| F-08 | 🔴 P0 | 密钥管理 | 仓库根（**无 `.gitignore`**；根目录存在 `.env` 约 29 字节） | 一旦 `git init && git add .`，`.env`（密钥）、`prisma/dev.db`（用户 PII）、`node_modules`、`.next`、`lib/generated` 均被纳入版本库，属"上线即泄露"的阻断性配置缺口。 | 立即新建 `.gitignore`：忽略 `.env`、`.env.*`、`.env.local`、`node_modules/`、`.next/`、`prisma/*.db`、`lib/generated/`；真实密钥放 `.env.local`。 | 安全卫士 |
| F-03 | 🟠 P1 | 会话 | `lib/auth.js:24`（`createSession` token 生成） | `token = 's_' + Math.random().toString(36).slice(2) + Date.now().toString(36)`。`Math.random()` 为非密码学 PRNG（可预测），前缀固定、时间分量可猜，不满足"会话令牌须由 CSPRNG 生成"，存在令牌推断 / 伪造风险。 | `import { randomBytes } from 'crypto'; const token = randomBytes(32).toString('base64url');`（或 `crypto.randomUUID()`）。 | 安全卫士 |
| F-04 | 🟠 P1 | 会话 | `lib/auth.js:28-33`（`xy_session`）、`app/api/auth/wechat/start/route.js:12-17`（`xy_wx_state`） | 两处 Cookie 均 `httpOnly:true, sameSite:'lax'`，但**均无 `secure:true`**；HTTPS 下若存在 HTTP 访问或明文跳板，Cookie 可被明文传输 / 非 HTTPS 上下文读取。 | 生产环境加 `secure: true`（如 `secure: process.env.NODE_ENV === 'production'`）；登录态会话 Cookie 建议 `sameSite:'strict'`（OAuth 回调用 lax 即可）。 | 安全卫士 |
| F-05 | 🟠 P1 | 认证 | `app/api/ai/generate/route.js:5-29`（全程无 `getSession()`） | AI 生成接口未校验登录态，任何匿名请求均可调用付费 LLM，导致**成本滥用 / 财务损失**，且本应仅教师可用的功能被公开（失效访问控制）。 | 入口加 `const u = await getSession(); if (!u) return 401;`；叠加每用户 / IP 限速与配额。 | 安全卫士 |
| F-06 | 🟠 P1 | 认证 / 配置 | `app/api/export/html/route.js:8-22`（`:19` filename 未转义） | 导出接口未鉴权，匿名可凭 `?id=` 下载任意课件（信息泄露，当前演示数据敏感度低但属典型失效访问控制）；`Content-Disposition: filename="${cw.id}.html"` 未转义，若 `cw.id` 日后来自不可信输入可造成**响应头注入**；响应缺 `X-Content-Type-Options: nosniff`。注：HTML 正文 XSS 已被 `esc()` 完整覆盖，无 XSS。 | 加会话校验（与 `/editor/courseware` 同权）；对 `cw.id` 做白名单 / 转义或改用固定安全文件名；补 `X-Content-Type-Options: nosniff`。 | 安全卫士 |
| F-07 | 🟠 P1 | 配置 / 依赖 | `package.json:13`（`next@14.2.5`） | `next 14.2.5` 受多项已公开 CVE 影响，最显著为 **CVE-2025-29927**（中间件鉴权绕过，严重级，14.2.25 修复）。本应用用 Server Component 守卫、无 `middleware.ts`，故该漏洞**不直接可利用**，但组件处于已知脆弱版本，后续若引入 middleware 即中招。 | 升级至 `next >= 14.2.25`（建议最新 14.2.x），并跑 `npm audit` 复核。 | 安全卫士 |
| F-09 | 🟡 P2 | CSRF | `app/api/auth/wechat/start/route.js:11`（state 生成） | `state = Math.random().toString(36).slice(2) + Date.now().toString(36)` 同 F-03 非 CSPRNG。因 state cookie 为 **httpOnly**（`callback` 中 `state !== savedState` 即拒 + 用完删 cookie），CSRF 已被大幅缓解，但 state 可预测会削弱防伪造强度。微信网站应用不支持 PKCE，属平台限制。 | `const state = randomBytes(16).toString('hex');`，保持 httpOnly + 用完即删（已做）。 | 安全卫士 |
| F-10 | 🟡 P2 | 配置 | `phone/route.js`、`mock-wechat/route.js`、`wechat/start/route.js`、`ai/generate/route.js`（均无限速） | 认证与 AI 接口均无速率限制；手机号登录可被用于批量建用户（资源耗尽），AI 接口可被刷量导致费用 DoS，微信 start 可被高频触发。 | 引入限速（如 Redis / 内存滑动窗口，或 `@upstash/ratelimit`）；对认证失败与 AI 调用设阈值与告警。 | 安全卫士 |
| F-11 | 🟡 P2 | 配置 | 全应用（无任何审计日志） | 登录成功 / 失败、会话创建 / 销毁、AI 调用、导出访问均无服务端日志，安全事件后**无法追溯与定责**（Repudiation）。 | 增加结构化安全日志（不含明文密码 / 令牌 / PII），覆盖认证生命周期与敏感操作；接入告警（异常多地登录、短时间大量建用户）。 | 安全卫士 |
| F-12 | 🟡 P2 | 配置 | `next.config.mjs`（仅 `reactStrictMode`，无 `headers()`） | 未设置 `Content-Security-Policy`、`Strict-Transport-Security`、`X-Frame-Options/frame-ancestors`、`X-Content-Type-Options`、`Referrer-Policy`。 | 在 `next.config.mjs` 用 `async headers()` 全局下发；CSP 对含 AI 文本渲染的页面尤有益（本项目 React 自动转义 JSX 已天然缓解多数 XSS，纵深防御仍应加）。 | 安全卫士 |
| F-13 | 🟡 P2 | 注入 | `lib/ai.js:41-62`（`buildPrompt` 拼接）、`app/api/ai/generate/route.js`（`c.prompt` 来自请求体） | 不可信输入（尤其 `chat` 的 `c.prompt`）未定界 / 校验即拼入提示词，存在 **LLM Prompt 注入**。当前爆炸半径有限：输出仅回传调用者本人、"采纳"只复制到剪贴板、导出已 `esc()`。但若后续新增"AI 结果落库→导出"链路，未净化输出可能被存储并触发下游问题。 | 用明确分隔符包裹不可信输入（如 `<user_input>...</user_input>`）；将 LLM 输出视为不可信；若持久化先校验 / 净化；绝不在特权上下文使用 LLM 输出。 | 安全卫士 |
| F-14 | 🟢 P3 | 配置 | `package.json:12,14`（`prisma 5.22.0`） | 为兼容经典 schema 固定 `5.22.0`，非紧急但应周期对照 Prisma 安全公告。 | 跑 `npm audit`、关注 Prisma 公告，在兼容前提下择机升级。 | 安全卫士 |
| F-15 | 🟢 P3 | 其他 | `lib/store.js:96-116`（`ensureSeed`） | 首次数据读取（含 `findUserByPhone` 等）即触发幂等 seed 写库，GET 请求产生写操作不常见；若 DB 只读 / 锁定会抛错。 | 改为应用启动 / 首个已鉴权请求时显式 seed，而非挂在每次读取上。 | 安全卫士 |

> 注：F-01 / F-02 / F-08 为 **P0 阻塞项**，上线前必须消除。

---

## 2.1 威胁建模（STRIDE）汇总

| 维度 | 是否有对应发现 | 对应编号 |
|------|----------------|----------|
| **Spoofing（伪造）** | 是 | F-01（冒充任意教师）、F-02（冒充演示用户）、F-03（伪造会话令牌）、F-09（弱 state 削弱防伪造） |
| **Tampering（篡改）** | 是 | F-08（`.env`/DB 泄露风险，须限文件权限防篡改）、F-13（LLM 注入可污染生成内容） |
| **Repudiation（抵赖）** | 是 | F-11（无审计日志，操作不可归因） |
| **Information Disclosure（信息泄露）** | 是 | F-06（导出未鉴权）、F-08（密钥 / DB 提交风险）、F-05（AI 接口公开） |
| **Denial of Service（拒绝服务）** | 是 | F-10（全链路无限速：批量建用户 + AI 刷量） |
| **Elevation of Privilege（权限提升）** | 部分 | 无独立垂直越权发现（schema 无 role 字段、用户平权）；权限提升主要通过 F-01 / F-02 认证绕过实现"成为任意用户" |

---

## 2.2 OWASP Top 10 (2021) 检查表

| 编号 | 类别 | 判定 | 说明 / 对应编号 |
|------|------|------|------------------|
| **A01** | Broken Access Control | ❌ 失败 | F-05（AI 接口未鉴权）、F-06（导出未鉴权） |
| **A02** | Cryptographic Failures | ❌ 失败 | F-03（非 CSPRNG 会话令牌）、F-04（Cookie 缺 Secure） |
| **A03** | Injection | ❌ 失败（部分） | F-13（LLM Prompt 注入）、F-06（响应头注入）；**通过项**：SQL 注入（Prisma 全参数化，无 `$queryRaw`/拼接）、导出 XSS（`esc()` 覆盖完整） |
| **A04** | Insecure Design | ❌ 失败 | F-01（无 OTP 的登录设计）、F-10（无限速 / 防爆破设计） |
| **A05** | Security Misconfiguration | ❌ 失败 | F-04（Cookie 配置）、F-07（依赖过旧）、F-08（`.gitignore`/`.env`）、F-12（缺失安全响应头） |
| **A06** | Vulnerable & Outdated Components | ❌ 失败 | F-07（`next 14.2.5` 含 CVE）、F-14（`prisma 5.22.0` 固定，低危） |
| **A07** | Identification & Authentication Failures | ❌ 失败 | F-01、F-02、F-03、F-10 |
| **A08** | Software & Data Integrity Failures | ❌ 失败 | F-13（LLM 输出被当作可信） |
| **A09** | Security Logging & Monitoring Failures | ❌ 失败 | F-11（无任何安全日志） |
| **A10** | SSRF | ✅ 通过 | 无用户可控 URL 被 `fetch`；`OPENAI_BASE_URL`、微信 API 均为服务端固定，未将用户输入拼入请求地址 |

---

## ✅ 行动清单（至少 3 条具体可执行项）

| # | 行动 | 负责方 | 紧急度 | 期望完成 |
|---|------|--------|--------|---------|
| 1 | **F-01**：手机号登录接入短信 OTP（下发→校验→`createSession`），或生产环境路由层禁用该入口 + 拒绝未注册号 | 全栈工程 | P0 | 上线前 |
| 2 | **F-02**：用 `wechatConfigured()` 门控 `mock-wechat` 路由，生产构建彻底移除 / 禁用 | 全栈工程 | P0 | 上线前 |
| 3 | **F-08**：新建 `.gitignore`（忽略 `.env` / `.env.*` / `node_modules/` / `.next/` / `prisma/*.db` / `lib/generated/`），确认密钥与用户库绝不被提交 | 全栈工程 | P0 | 立即 |
| 4 | **F-03 / F-09**：token 与微信 state 改用 `crypto.randomBytes` / `randomUUID`（CSPRNG） | 全栈工程 | P1 | 下一迭代 |
| 5 | **F-04 / F-12**：会话与 state Cookie 加 `secure`（生产）；`next.config.mjs` 全局下发 CSP/HSTS/X-Frame/X-Content-Type-Options/Referrer-Policy | 全栈工程 | P1 | 下一迭代 |
| 6 | **F-05 / F-06**：AI 生成与导出 HTML 接口加 `getSession()` 鉴权；导出 filename 白名单 / 转义 + `nosniff` 头 | 全栈工程 | P1 | 下一迭代 |
| 7 | **F-07 / F-10 / F-11 / F-13**：升级 `next>=14.2.25` + `npm audit`；认证 / AI 接口引入限速与配额；补齐结构化安全日志与告警；LLM 输入用分隔符包裹、输出视为不可信 | 全栈工程 | P1 / P2 | 加固阶段 |
| 8 | **F-14 / F-15**：周期关注 Prisma 安全公告择机升级；将 `ensureSeed` 改为启动 / 首鉴权请求显式执行 | 全栈工程 | P3 | 维护期 |

---

## ⚠️ 待完善 / 已知局限

- **审计方式**：全量源码静态审查 + 依赖版本核对；环境无法联网跑 `npm audit`，CVE 仅按版本号核对，未对运行实例做动态利用，未读取 `.env` 内容。
- **CVE 可利用性**：`next 14.2.5` 的 CVE-2025-29927 因无 `middleware.ts` 不直接可利用，但属已知脆弱版本，后续引入 middleware 即中招。
- **LLM 注入爆炸半径**：当前有限（输出仅回传本人、已 `esc()`）；若新增"AI 落库→导出"链路需重新评估（F-13）。
- **平台限制**：微信网站应用不支持 PKCE，state 防伪造受平台约束（F-09）。
- **修复上线回滚预案**（供参考）：合并安全补丁前对当前可运行版本打 `git tag`（如 `pre-security-fix`）作为可回退基线；认证链路（F-01/F-02/F-03/F-04）与导出（F-06）属高风险改动，建议灰度发布并准备一键回退；修复后必须回归验证登录→会话→AI→导出全链路；密钥相关修复后若曾落入 `.env` 且存在提交风险，立即轮换 `WECHAT_SECRET` / `OPENAI_API_KEY` 并确认历史记录无密钥（必要时 `git filter-repo` 清理）。

---

## 📚 成员产出索引

- gstack-security-officer（安全卫士）原始产出：本文件"综合审查发现"（F-01~F-15）、"威胁建模 STRIDE 汇总"、"OWASP Top 10 检查表"三段均汇编自其完整结构化回传；原始 15 条发现 + STRIDE + OWASP 明细由主理人留存。

---

> 本报告由软件工坊 AI 协作生成，关键决策请由工程负责人复核。
