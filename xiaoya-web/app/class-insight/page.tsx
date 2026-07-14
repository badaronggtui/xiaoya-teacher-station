import Page from "@/components/Page";
import Card from "@/components/Card";
import StatCard from "@/components/StatCard";
import Progress from "@/components/Progress";
import Avatar from "@/components/Avatar";
import {
  IconInsight,
  IconSparkle,
  IconBook,
  IconArrowUpRight,
} from "@/components/Icons";

const distribution = [
  { range: "<60", count: 2 },
  { range: "60-69", count: 4 },
  { range: "70-79", count: 9 },
  { range: "80-89", count: 15 },
  { range: "90-100", count: 10 },
];
const maxCount = Math.max(...distribution.map((d) => d.count));

const mastery = [
  { name: "识字与写字", value: 92 },
  { name: "阅读理解", value: 78 },
  { name: "习作表达", value: 65, tone: "honey" as const },
  { name: "口语交际", value: 88 },
  { name: "综合性学习", value: 71, tone: "honey" as const },
];

const students = [
  { name: "李梓萱", score: 96, trend: "↑", tone: "sage" as const },
  { name: "王浩然", score: 91, trend: "↑", tone: "sage" as const },
  { name: "张可欣", score: 85, trend: "→", tone: "ink3" as const },
  { name: "陈思远", score: 78, trend: "↓", tone: "rose" as const },
  { name: "刘子涵", score: 72, trend: "↓", tone: "rose" as const },
];

export default function ClassInsightPage() {
  return (
    <Page title="班级学情">
      <div className="space-y-4">
        {/* KPI row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="班级平均分"
            value="87.5"
            hint="较上月 +3.2"
            icon={<IconInsight className="h-5 w-5" />}
            tone="sage"
          />
          <StatCard
            label="优秀率"
            value="42%"
            hint="90 分以上 10 人"
            icon={<IconArrowUpRight className="h-5 w-5" />}
            tone="honey"
          />
          <StatCard
            label="及格率"
            value="96%"
            hint="待关注 1 人"
            icon={<IconBook className="h-5 w-5" />}
            tone="rose"
          />
          <StatCard
            label="进步人数"
            value="11"
            hint="本月较上月"
            icon={<IconArrowUpRight className="h-5 w-5" />}
            tone="ink3"
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {/* Score distribution */}
          <Card className="p-5 lg:col-span-2">
            <h3 className="mb-4 text-sm font-medium text-ink">成绩分布</h3>
            <div className="flex h-44 items-end justify-around gap-4">
              {distribution.map((d) => (
                <div
                  key={d.range}
                  className="flex h-full flex-1 flex-col items-center justify-end"
                >
                  <span className="mb-1 text-xs font-medium text-ink2">
                    {d.count}
                  </span>
                  <div
                    className="w-full rounded-t bg-sage"
                    style={{ height: `${(d.count / maxCount) * 100}%` }}
                  />
                  <span className="mt-2 text-xs text-ink3">{d.range}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Student list */}
          <Card className="p-5">
            <h3 className="mb-3 text-sm font-medium text-ink">学生榜单</h3>
            <ul className="space-y-3">
              {students.map((s) => (
                <li key={s.name} className="flex items-center gap-3">
                  <Avatar name={s.name} size={32} tone={s.tone} />
                  <span className="flex-1 text-sm text-ink2">{s.name}</span>
                  <span className="font-display text-sm font-semibold text-ink">
                    {s.score}
                  </span>
                  <span
                    className={`w-4 text-center text-xs ${
                      s.trend === "↑"
                        ? "text-sageDeep"
                        : s.trend === "↓"
                          ? "text-rose"
                          : "text-ink3"
                    }`}
                  >
                    {s.trend}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Knowledge mastery */}
          <Card className="p-5 lg:col-span-2">
            <h3 className="mb-4 text-sm font-medium text-ink">知识点掌握度</h3>
            <ul className="space-y-4">
              {mastery.map((m) => (
                <li key={m.name}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="text-ink2">{m.name}</span>
                    <span className="font-display font-medium text-ink">
                      {m.value}%
                    </span>
                  </div>
                  <Progress value={m.value} tone={m.tone ?? "sage"} />
                </li>
              ))}
            </ul>
          </Card>

          {/* AI insight */}
          <Card className="flex flex-col p-5">
            <div className="mb-3 flex items-center gap-2 text-sageDeep">
              <IconSparkle className="h-5 w-5" />
              <h3 className="text-sm font-medium text-ink">AI 学情洞察</h3>
            </div>
            <p className="text-sm leading-relaxed text-ink2">
              班级整体向好，但「习作表达」与「综合性学习」掌握度偏低，建议下周安排一次读写结合的小练笔，并针对陈思远、刘子涵做个性化辅导。
            </p>
          </Card>
        </div>
      </div>
    </Page>
  );
}
