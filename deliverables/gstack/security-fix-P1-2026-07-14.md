# P1 安全加固报告（F-03~F-07）· 2026-07-14

> 工程：xiaoya-teacher-station（根目录 Next.js 14 + JS 全栈，非 xiaoya-web 原型）
> 审计基准：deliverables/gstack/security-audit-2026-07-13.md

## 【P1 落地】
- **F-03** `lib/auth.js:25` token 改为 `randomBytes(32).toString('base64url')`（CSPRNG）✅。附修 **F-09** `app/api/auth/wechat/start/route.js:11` state 改为 `randomBytes(16).toString('hex')`。
- **F-04** `lib/auth.js:29-35` 会话 Cookie 加 `secure: NODE_ENV==='production'` + `sameSite:'strict'`；`wechat/start:12-18` state Cookie 加 `secure` 保留 `lax` ✅。
- **F-05** `app/api/ai/generate/route.js:4,44-52` 入口加 `getSession()` 鉴权（401）+ 每用户/IP 内存滑动窗口限速（429，60s/20 次，附 @upstash/ratelimit 迁移 TODO）✅。
- **F-06** `app/api/export/html/route.js:3,10-28` 加 `getSession()` 鉴权（401）+ `safeFilename()` 剥离响应头注入字符 + 补 `X-Content-Type-Options: nosniff` ✅。
- **F-07** `next` 14.2.5 → **14.2.35**（`package.json:13` `^14.2.35`）；`npm audit`（官方源）剩 2 项（1 高 / 1 中），**均在 next 自带依赖树内**，仅 `next@16`（破坏性大版本）可彻底修复，超出本次范围 ✅。

## 【OWASP/STRIDE 复核】
- P1 对应项已清：A01（F-05/F-06 失效访问控制）、A02（F-03/F-04 弱熵/缺 Secure）、A04（F-05 限速）、A05（F-04/F-06 配置）。
- **P0 现状**：F-08 因根目录已存在合规 `.gitignore`（覆盖 `.env`/`node_modules/`/`.next/`/`prisma/*.db`/`lib/generated/`，且仓库尚未 `git init`）视作已缓解；**F-01（手机号免 OTP）、F-02（mock-wechat 常驻）未动，仍开放**，待 P0 处理。
- **新发现**：无。其余 `Math.random` 仅存在于 `lib/generated/prisma/runtime/`（Prisma 生成码），非业务令牌。

## 【验证】
- 4 个修改文件均 `node --check` 语法通过。
- **未跑 `next build`**：沙箱 `.next` safe-delete 守卫会拦截清理，且构建期耦合 Prisma/DB（非代码缺陷）。根工程为 JS（`jsconfig.json`）无 `tsconfig`，故以 `node --check` 代替 `tsc` 验证。

## 【遗留 / 人工确认】
1. F-01 / F-02 仍待 P0 封堵。
2. 前端调用 `/api/ai/generate`、`/api/export/html` 须**同源**以携带会话 Cookie，否则 401。
3. 限速为内存版；多实例 / Serverless 部署需换 `@upstash/ratelimit` 等集中式方案（对应 F-10）。
4. 残留 next CVE 建议排期升级 v16（破坏性，需回归测试）。
5. 原文件备份：`tmp/sec-backup-20260714/`。
