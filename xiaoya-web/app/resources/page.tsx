import Page from "@/components/Page";
import Card from "@/components/Card";
import Chip from "@/components/Chip";
import Button from "@/components/Button";
import { IconSearch, IconResources, IconBook, IconSlides, IconQuiz, IconSparkle } from "@/components/Icons";

const filters = ["全部", "教案模板", "课件", "试题", "教研", "素材"];

const resources = [
  { title: "《富饶的西沙群岛》教案模板", type: "教案模板", meta: "巴老师 · 2.3 MB", tone: "bg-sage/10 text-sageDeep", icon: IconBook },
  { title: "比喻句专项课件", type: "课件", meta: "教研员王 · 8.1 MB", tone: "bg-honey/15 text-honey", icon: IconSlides },
  { title: "三年级上册期中试卷", type: "试题", meta: "资源库 · 1.1 MB", tone: "bg-rose/15 text-rose", icon: IconQuiz },
  { title: "大单元教学设计指南", type: "教研", meta: "小芽 · 540 KB", tone: "bg-sage/10 text-sageDeep", icon: IconSparkle },
  { title: "课堂互动游戏素材包", type: "素材", meta: "资源库 · 12 MB", tone: "bg-honey/15 text-honey", icon: IconResources },
  { title: "生字卡片 PNG 合集", type: "素材", meta: "李梓萱 · 6.7 MB", tone: "bg-ink3/15 text-ink3", icon: IconResources },
];

const favorites = ["《西沙群岛》课件", "期中试卷", "生字卡片"];
const downloads = ["比喻句课件", "大单元指南", "期中试卷"];

export default function ResourcesPage() {
  return (
    <Page title="资源中心">
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        {/* Main */}
        <div className="space-y-4">
          <div className="relative">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink3" />
            <input
              type="search"
              aria-label="搜索资源"
              placeholder="搜索教案、课件、试题…"
              className="h-11 w-full rounded-btn border border-border bg-surface pl-10 pr-3.5 text-sm text-ink placeholder:text-ink3 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((f, i) => (
              <Chip key={f} active={i === 0}>
                {f}
              </Chip>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {resources.map((r) => {
              const Icon = r.icon;
              return (
                <Card key={r.title} hover className="overflow-hidden">
                  <div
                    className={`flex aspect-video items-center justify-center ${r.tone}`}
                  >
                    <Icon className="h-10 w-10" />
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-medium text-ink">{r.title}</h3>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-xs text-ink3">{r.meta}</span>
                      <Button size="sm" variant="ghost">
                        使用
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="mb-3 text-sm font-medium text-ink">我的收藏</h3>
            <ul className="space-y-2">
              {favorites.map((f) => (
                <li
                  key={f}
                  className="flex items-center gap-2 rounded-btn bg-canvas px-3 py-2 text-sm text-ink2"
                >
                  <IconResources className="h-4 w-4 text-honey" />
                  {f}
                </li>
              ))}
            </ul>
          </Card>
          <Card className="p-5">
            <h3 className="mb-3 text-sm font-medium text-ink">最近下载</h3>
            <ul className="space-y-2">
              {downloads.map((d) => (
                <li
                  key={d}
                  className="flex items-center gap-2 rounded-btn bg-canvas px-3 py-2 text-sm text-ink2"
                >
                  <IconBook className="h-4 w-4 text-sageDeep" />
                  {d}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </Page>
  );
}
