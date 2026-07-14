import Page from "@/components/Page";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Avatar from "@/components/Avatar";
import { IconClock } from "@/components/Icons";

const stats = [
  { label: "生成教案", value: "128" },
  { label: "制作课件", value: "38" },
  { label: "覆盖班级", value: "4" },
];

const activities = [
  {
    dot: "bg-sage",
    text: "完成了《富饶的西沙群岛》公开课教案",
    time: "今天 09:12",
  },
  {
    dot: "bg-honey",
    text: "导出了三年级期中测试卷（PDF）",
    time: "昨天 16:40",
  },
];

export default function ProfilePage() {
  return (
    <Page title="个人中心">
      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        {/* Profile card */}
        <Card className="flex h-fit flex-col items-center p-6 text-center">
          <Avatar name="巴老师" size={120} />
          <h2 className="mt-4 text-lg font-semibold text-ink">巴老师</h2>
          <p className="mt-1 text-sm text-ink3">小学语文教师</p>
          <Button variant="secondary" size="sm" className="mt-5">
            编辑资料
          </Button>
        </Card>

        {/* Right */}
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            {stats.map((s) => (
              <Card key={s.label} className="p-4 text-center">
                <p className="font-display text-2xl font-semibold text-ink">
                  {s.value}
                </p>
                <p className="mt-1 text-xs text-ink3">{s.label}</p>
              </Card>
            ))}
          </div>

          <Card className="p-5">
            <h3 className="mb-3 text-sm font-medium text-ink">最近动态</h3>
            <ul className="space-y-3">
              {activities.map((a, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span
                    className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${a.dot}`}
                  />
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
      </div>
    </Page>
  );
}
