import Link from "next/link";
import { IconSparkle, IconWeChat, IconWeCom, IconLock } from "@/components/Icons";

const bullets = [
  "智能教案与课件一键生成",
  "班级学情实时洞察",
  "备课负担平均减轻 70%",
];

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-canvas lg:flex">
      {/* Brand panel */}
      <section className="flex flex-col justify-between bg-gradient-to-br from-sage to-sageDeep p-8 text-white lg:w-[45%] lg:p-12">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-btn bg-white/15 font-display text-xl font-bold">
            芽
          </span>
          <span className="text-lg font-medium">小芽教师智能体工作站</span>
        </div>

        <div className="py-10">
          <h1 className="text-3xl font-semibold leading-snug sm:text-4xl">
            用 AI 重新定义
            <br />
            备课与教学
          </h1>
          <ul className="mt-8 space-y-4">
            {bullets.map((b) => (
              <li key={b} className="flex items-center gap-3 text-white/90">
                <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-white/15">
                  <IconSparkle className="h-4 w-4" />
                </span>
                {b}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-white/70">
          © 2025 小芽 · 让每一位老师都拥有 AI 助教
        </p>
      </section>

      {/* Form panel */}
      <section className="flex flex-1 items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-semibold text-ink">欢迎回来</h2>
          <p className="mt-1 text-sm text-ink3">登录以继续使用小芽工作台</p>

          <form className="mt-8 space-y-4" action="#" method="post">
            <div>
              <label
                htmlFor="account"
                className="mb-1.5 block text-sm font-medium text-ink2"
              >
                手机号 / 邮箱
              </label>
              <input
                id="account"
                name="account"
                type="text"
                autoComplete="username"
                placeholder="请输入手机号或邮箱"
                className="h-11 w-full rounded-btn border border-border bg-surface px-3.5 text-sm text-ink placeholder:text-ink3 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-ink2"
                >
                  密码
                </label>
                <Link
                  href="#"
                  className="text-sm text-sageDeep hover:underline"
                >
                  忘记密码
                </Link>
              </div>
              <div className="relative">
                <IconLock className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink3" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="请输入密码"
                  className="h-11 w-full rounded-btn border border-border bg-surface pl-10 pr-3.5 text-sm text-ink placeholder:text-ink3 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-ink2">
              <input
                type="checkbox"
                defaultChecked
                className="h-4 w-4 rounded border-border text-sage focus:ring-sage"
              />
              记住我
            </label>

            <button
              type="submit"
              className="h-11 w-full rounded-btn bg-sage text-sm font-medium text-white transition hover:bg-sageDeep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              登录
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-ink3">
            <span className="h-px flex-1 bg-border" />
            或使用以下方式登录
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-btn border border-border bg-surface text-sm font-medium text-ink2 transition hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage"
            >
              <IconWeChat className="h-5 w-5 text-sageDeep" />
              微信
            </button>
            <button
              type="button"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-btn border border-border bg-surface text-sm font-medium text-ink2 transition hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage"
            >
              <IconWeCom className="h-5 w-5 text-honey" />
              企业微信
            </button>
          </div>

          <p className="mt-8 text-center text-sm text-ink3">
            还没有账号？
            <Link href="#" className="font-medium text-sageDeep hover:underline">
              立即注册
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
