import Link from "next/link";
import Page from "@/components/Page";
import Card from "@/components/Card";
import StatCard from "@/components/StatCard";
import {
  IconWorkbench,
  IconPlan,
  IconSlides,
  IconInsight,
  IconCalendar,
  IconResources,
  IconSparkle,
  IconChat,
  IconArrowUpRight,
  IconBook,
  IconClock,
} from "@/components/Icons";

const modules = [
  {
    title: "教案",
    desc: "AI 一键生成结构化教案",
    href: "/lesson-plan",
    icon: IconPlan,
    tone: "bg-sage/10 text-sageDeep",
  },
  {
    title: "课件",
    desc: "智能排版与配图建议",
    href: "/courseware",
    icon: IconSlides,
    tone: "bg-honey/15 text-honey",
  },
  {
    title: "学情",
    desc: "班级数据实时洞察",
    href: "/class-insight",
    icon: IconInsight,
    tone: "bg-rose/15 text-rose",
  },
  {
    title: "计划",
    desc: "周教学安排与提醒",
    href: "/teaching-plan",
    icon: IconCalendar,
    tone: "bg-sage/10 text-sageDeep",
  },
  {
    title: "资源",
    desc: "备课素材中心",
    href: "/resources",
    icon: IconResources,
    tone: "bg-honey/15 text-honey",
  },
  {
    title: "工作台",
    desc: "回到总览首页",
    href: "/",
    icon: IconWorkbench,
    tone: "bg-ink3/15 text-ink3",
  },
];

const activities = [
  {
    dot: "bg-sage",
    text: "小芽已为你生成《富饶的西沙群岛》教案草稿",
    time: "10 分钟前",
  },
  {
    dot: "bg-honey",
    text: "教务通知：本周五前提交单元测试卷",
    time: "1 小时前",
  },
  {
    dot: "bg-rose",
    text: "三（2）班语文平均分较上月提升 3.2 分",
    time: "今天 09:20",
  },
  {
    dot: "bg-ink3",
    text: "你收藏的课件《比喻句专项》更新了 2 页",
    time: "昨天",
  },
];

export default function HomePage() {
  return (
    <Page title="工作台">
      <div className="space-y-6">
        {/* Hero */}
        <section className="rounded-card bg-gradient-to-br from-sage to-sageDeep p-6 text-white shadow-card sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display text-sm uppercase tracking-wide text-white/80">
                下午好
              </p>
              <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">
                巴老师，准备好今天的备课了吗？
              </h2>
              <p className="mt-2 max-w-xl text-sm text-white/85">
                今天有 3 项备课任务待完成，小芽已为你生成《富饶的西沙群岛》教案草稿，可直接编辑。
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/lesson-plan"
                  className="inline-flex h-11 items-center rounded-btn bg-white px-5 text-sm font-medium text-sageDeep transition hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  继续备课
                </Link>
                <Link
                  href="/chat"
                  className="inline-flex h-11 items-center rounded-btn border border-white/40 px-5 text-sm font-medium text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  问问小芽
                </Link>
              </div>
            </div>
            <div className="hidden h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-white/15 sm:flex">
              <IconSparkle className="h-7 w-7" />
            </div>
          </div>
        </section>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="本周生成教案"
            value="12"
            hint="较上周 +3"
            icon={<IconBook className="h-5 w-5" />}
            tone="sage"
          />
          <StatCard
            label="制作课件"
            value="5"
            hint="进行中 2"
            icon={<IconSlides className="h-5 w-5" />}
            tone="honey"
          />
          <StatCard
            label="待批改作业"
            value="28"
            hint="今日新增 9"
            icon={<IconBook className="h-5 w-5" />}
            tone="rose"
          />
          <StatCard
            label="AI 对话"
            value="47"
            hint="本月累计"
            icon={<IconChat className="h-5 w-5" />}
            tone="ink3"
          />
        </div>

        {/* Feature modules */}
        <div>
          <h3 className="mb-3 text-base font-medium text-ink">教学模块</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((m) => {
              const Icon = m.icon;
              return (
                <Link key={m.title} href={m.href} className="group">
                  <Card hover className="flex h-full items-center gap-4 p-5">
                    <span
                      className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-btn ${m.tone}`}
                    >
                      <Icon className="h-6 w-6" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-ink">{m.title}</p>
                      <p className="truncate text-sm text-ink3">{m.desc}</p>
                    </div>
                    <IconArrowUpRight className="h-5 w-5 flex-shrink-0 text-ink3 transition-transform group-hover:translate-x-0.5 group-hover:text-sage" />
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent activity */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-medium text-ink">最近动态</h3>
            <Link
              href="/notifications"
              className="inline-flex items-center gap-1 text-sm text-sageDeep hover:underline"
            >
              查看全部 <IconArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="divide-y divide-border">
            {activities.map((a, i) => (
              <li key={i} className="flex items-center gap-3 py-3">
                <span className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${a.dot}`} />
                <span className="flex-1 text-sm text-ink2">{a.text}</span>
                <span className="flex items-center gap-1 text-xs text-ink3">
                  <IconClock className="h-3.5 w-3.5" />
                  {a.time}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Page>
  );
}
