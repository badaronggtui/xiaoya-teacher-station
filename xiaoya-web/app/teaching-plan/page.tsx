import Page from "@/components/Page";
import Card from "@/components/Card";
import { IconSparkle, IconCheck, IconCalendar } from "@/components/Icons";

const days = [
  { label: "周一", date: "14", lessons: ["语文·《海滨小城》", "主题班会"] },
  { label: "周二", date: "15", lessons: ["作文指导课"] },
  { label: "周三", date: "16", today: true, lessons: ["语文·《西沙群岛》", "公开课磨课", "教研组会"] },
  { label: "周四", date: "17", lessons: ["单元测试"] },
  { label: "周五", date: "18", lessons: ["试卷讲评"] },
  { label: "周六", date: "19", lessons: [] },
  { label: "周日", date: "20", lessons: [] },
];

const todos = [
  { text: "打磨《西沙群岛》公开课课件", done: true },
  { text: "提交本周教研材料", done: false },
  { text: "批改三（2）班单元测试卷", done: false },
  { text: "回复 2 位家长消息", done: false },
];

const weekProgress = 4;
const weekTotal = 7;

export default function TeachingPlanPage() {
  return (
    <Page title="教学计划">
      <div className="space-y-4">
        {/* Week progress */}
        <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-btn bg-sage/10 text-sageDeep">
              <IconCalendar className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm text-ink2">本周教学进度</p>
              <p className="font-display text-lg font-semibold text-ink">
                第 {weekProgress} / {weekTotal} 天
              </p>
            </div>
          </div>
          <div className="flex flex-1 gap-1.5 sm:max-w-md">
            {Array.from({ length: weekTotal }).map((_, i) => (
              <span
                key={i}
                className={`h-2.5 flex-1 rounded-full ${
                  i < weekProgress ? "bg-sage" : "bg-border"
                }`}
              />
            ))}
          </div>
        </Card>

        {/* Week calendar */}
        <Card className="p-5">
          <h3 className="mb-4 text-sm font-medium text-ink">本周课表</h3>
          <div className="overflow-x-auto">
            <div className="grid min-w-[700px] grid-cols-7 gap-2">
              {days.map((d) => (
                <div
                  key={d.label}
                  className={`flex flex-col rounded-btn border p-2 ${
                    d.today
                      ? "border-sage bg-sage/5"
                      : "border-border bg-canvas"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-ink2">
                      {d.label}
                    </span>
                    <span
                      className={`text-xs ${
                        d.today
                          ? "rounded-full bg-sage px-1.5 py-0.5 font-medium text-white"
                          : "text-ink3"
                      }`}
                    >
                      {d.date}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {d.lessons.length === 0 ? (
                      <span className="block py-2 text-center text-xs text-ink3">
                        休息
                      </span>
                    ) : (
                      d.lessons.map((l) => (
                        <span
                          key={l}
                          className="block rounded bg-surface px-2 py-1.5 text-xs leading-snug text-ink2 shadow-soft"
                        >
                          {l}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* Today's todo */}
          <Card className="p-5">
            <h3 className="mb-3 text-sm font-medium text-ink">今日待办</h3>
            <ul className="space-y-2.5">
              {todos.map((t) => (
                <li key={t.text} className="flex items-center gap-3">
                  <span
                    className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border ${
                      t.done
                        ? "border-sage bg-sage text-white"
                        : "border-border bg-surface"
                    }`}
                  >
                    {t.done && <IconCheck className="h-3.5 w-3.5" />}
                  </span>
                  <span
                    className={`text-sm ${
                      t.done ? "text-ink3 line-through" : "text-ink2"
                    }`}
                  >
                    {t.text}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          {/* AI weekly suggestion */}
          <Card className="flex flex-col p-5">
            <div className="mb-3 flex items-center gap-2 text-sageDeep">
              <IconSparkle className="h-5 w-5" />
              <h3 className="text-sm font-medium text-ink">AI 周计划建议</h3>
            </div>
            <p className="text-sm leading-relaxed text-ink2">
              本周三为公开课，建议周一、二集中打磨教案与课件；周四测试后周五讲评，周末预留时间做学情复盘。可把「习作表达」专项练习穿插到每日课后。
            </p>
          </Card>
        </div>
      </div>
    </Page>
  );
}
