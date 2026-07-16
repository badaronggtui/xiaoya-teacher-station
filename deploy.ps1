# xiaoya-teacher-station 部署辅助脚本
# 请在【本机图形界面 PowerShell】中运行本脚本（不要在工作区/沙箱里跑）。
# 运行后若弹出 Git 凭据窗口，输入：
#   用户名：badaronggtui
#   密码：你的 GitHub Personal Access Token（不是网页密码）

$ErrorActionPreference = "Stop"
$repo = "C:\Users\Administrator\WorkBuddy\教育AI"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  xiaoya-teacher-station 代码推送脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Set-Location $repo

# 确认 remote 已设置
$remote = git remote get-url origin 2>$null
if (-not $remote) {
    Write-Host "未检测到 origin，正在添加..." -ForegroundColor Yellow
    git remote add origin https://github.com/badaronggtui/xiaoya-teacher-station.git
}

# 先尝试拉取（空仓库首次可忽略错误），再推送
Write-Host "正在推送 master 分支到 GitHub..." -ForegroundColor Cyan
Write-Host "（弹窗提示密码时，粘贴你的 Personal Access Token）" -ForegroundColor Yellow
git push -u origin master 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ 推送成功！代码已上传到 GitHub。" -ForegroundColor Green
    Write-Host "接下来做 Vercel 部署（网页，约 2 分钟）：" -ForegroundColor Yellow
    Write-Host "  1. 打开 https://vercel.com ，用 GitHub 账号登录" -ForegroundColor White
    Write-Host "  2. Add New -> Project -> 导入 xiaoya-teacher-station 仓库" -ForegroundColor White
    Write-Host "  3. Build Command 已固化在 vercel.json，无需改动（prisma generate && next build）" -ForegroundColor White
    Write-Host "  4. Environment Variables 填 DATABASE_URL（建 Vercel Postgres 后自动注入）" -ForegroundColor White
    Write-Host "  5. 点击 Deploy" -ForegroundColor White
} else {
    Write-Host "❌ 推送失败（退出码 $LASTEXITCODE）。请确认 PAT 已勾选 repo 权限，或先去 GitHub Desktop 登录一次。" -ForegroundColor Red
}
Read-Host "按回车退出"
