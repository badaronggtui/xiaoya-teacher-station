import Page from "@/components/Page";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Chip from "@/components/Chip";
import { IconSparkle, IconSlides } from "@/components/Icons";

const slides = [
  { name: "封面：富饶的西沙群岛", active: true },
  { name: "学习目标", active: false },
  { name: "海岛风光", active: false },
  { name: "海底世界", active: false },
  { name: "练习与小结", active: false },
];

const aiActions = [
  "生成整套幻灯片",
  "配图建议",
  "生成课堂互动",
  "导出 PPTX",
];

export default function CoursewarePage() {
  return (
    <Page title="课件制作" fill>
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto lg:grid-cols-[260px_1fr_300px] lg:overflow-hidden">
        {/* Left: meta + outline */}
        <Card className="overflow-y-auto p-4 lg:min-h-0">
          <h3 className="mb-3 text-sm font-medium text-ink">课件信息</h3>
          <div className="mb-4 flex flex-wrap gap-2">
            <Chip active>三年级</Chip>
            <Chip active>语文</Chip>
            <Chip>16 页</Chip>
          </div>
          <p className="mb-2 text-xs text-ink3">幻灯片大纲</p>
          <ul className="space-y-1">
            {slides.map((s) => (
              <li key={s.name}>
                <button
                  type="button"
                  className={`w-full rounded-btn px-3 py-2 text-left text-sm transition ${
                    s.active
                      ? "bg-sage/10 font-medium text-sageDeep"
                      : "text-ink2 hover:bg-canvas"
                  }`}
                >
                  {s.name}
                </button>
              </li>
            ))}
          </ul>
        </Card>

        {/* Center: current slide editor */}
        <Card className="flex min-h-0 flex-col overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <IconSlides className="h-5 w-5 text-honey" />
              <h3 className="text-sm font-medium text-ink">
                当前幻灯片 · 封面
              </h3>
            </div>
            <Button size="sm" variant="secondary">
              添加一页
            </Button>
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center bg-canvas p-6">
            <div className="flex aspect-video w-full max-w-xl items-center justify-center rounded-card border border-dashed border-border bg-surface text-center">
              <div>
                <p className="font-display text-2xl font-semibold text-ink">
                  富饶的西沙群岛
                </p>
                <p className="mt-2 text-sm text-ink3">
                  点击右侧 AI 助手生成排版与配图
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Right: AI courseware assistant */}
        <Card className="flex flex-col overflow-y-auto p-4 lg:min-h-0">
          <div className="mb-4 flex items-center gap-2 text-honey">
            <IconSparkle className="h-5 w-5" />
            <h3 className="text-sm font-medium text-ink">AI 课件助手</h3>
          </div>
          <div className="space-y-2">
            {aiActions.map((a) => (
              <Button key={a} variant="secondary" fullWidth className="!justify-start">
                {a}
              </Button>
            ))}
          </div>
          <div className="mt-4 rounded-btn border border-honey/30 bg-honey/5 p-3 text-xs leading-relaxed text-ink2">
            <p className="mb-1 font-medium text-honey">小芽建议</p>
            封面建议使用海蓝渐变背景并配一张珊瑚礁实拍图，可显著提升第一印象。
          </div>
        </Card>
      </div>
    </Page>
  );
}
