import Page from "@/components/Page";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Avatar from "@/components/Avatar";
import { IconSparkle, IconPlus, IconSend, IconPlan, IconInsight, IconSlides, IconQuiz } from "@/components/Icons";

const sessions = [
  "《富饶的西沙群岛》教案",
  "三（2）班月考学情分析",
  "比喻句专项课件",
];

const tools = [
  { name: "生成教案", icon: IconPlan },
  { name: "分析学情", icon: IconInsight },
  { name: "制作课件", icon: IconSlides },
  { name: "出题组卷", icon: IconQuiz },
];

export default function ChatPage() {
  return (
    <Page title="AI 智能体对话" fill>
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto lg:grid-cols-[240px_1fr_280px] lg:overflow-hidden">
        {/* Left: session history */}
        <Card className="flex flex-col overflow-y-auto p-4 lg:min-h-0">
          <Button size="sm" fullWidth className="mb-4">
            <IconPlus className="h-4 w-4" />
            新建对话
          </Button>
          <p className="mb-2 text-xs text-ink3">今天</p>
          <ul className="space-y-1">
            {sessions.map((s, i) => (
              <li key={s}>
                <button
                  type="button"
                  className={`w-full truncate rounded-btn px-3 py-2 text-left text-sm transition ${
                    i === 0
                      ? "bg-sage/10 font-medium text-sageDeep"
                      : "text-ink2 hover:bg-canvas"
                  }`}
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        </Card>

        {/* Center: chat area */}
        <Card className="flex min-h-0 flex-col overflow-hidden p-0">
          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            {/* user bubble */}
            <div className="flex justify-end">
              <div className="max-w-[80%] rounded-card rounded-br-sm bg-sage px-4 py-2.5 text-sm text-white">
                帮我生成一份三年级语文《富饶的西沙群岛》的教案大纲。
              </div>
            </div>
            {/* assistant bubble */}
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-sage/15 text-sageDeep">
                <IconSparkle className="h-5 w-5" />
              </span>
              <div className="max-w-[85%] rounded-card rounded-tl-sm border border-border bg-surface px-4 py-3 text-sm leading-relaxed text-ink">
                <p className="font-medium text-sageDeep">小芽为你生成教案大纲：</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink2">
                  <li>教学目标：识字写字 + 朗读感悟</li>
                  <li>情境导入：播放西沙群岛视频</li>
                  <li>初读感知：整体把握课文结构</li>
                  <li>精读品味：围绕“风景优美、物产丰富”展开</li>
                  <li>拓展练习与课堂小结</li>
                </ol>
              </div>
            </div>
          </div>

          {/* input bar */}
          <div className="border-t border-border p-3">
            <div className="flex items-end gap-2">
              <label htmlFor="chat-input" className="sr-only">
                输入消息
              </label>
              <textarea
                id="chat-input"
                rows={1}
                placeholder="给小芽发消息…"
                className="max-h-32 min-h-[44px] flex-1 resize-none rounded-btn border border-border bg-canvas px-3.5 py-3 text-sm text-ink placeholder:text-ink3 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
              />
              <button
                type="button"
                aria-label="发送"
                className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-btn bg-sage text-white transition hover:bg-sageDeep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              >
                <IconSend className="h-5 w-5" />
              </button>
            </div>
          </div>
        </Card>

        {/* Right: AI toolbox */}
        <Card className="overflow-y-auto p-4 lg:min-h-0">
          <div className="mb-4 flex items-center gap-2 text-sageDeep">
            <IconSparkle className="h-5 w-5" />
            <h3 className="text-sm font-medium text-ink">AI 工具箱</h3>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            {tools.map((t) => {
              const Icon = t.icon;
              return (
                <Button
                  key={t.name}
                  variant="secondary"
                  fullWidth
                  className="h-auto !justify-start gap-3 py-3"
                >
                  <Icon className="h-5 w-5 text-sageDeep" />
                  {t.name}
                </Button>
              );
            })}
          </div>
        </Card>
      </div>
    </Page>
  );
}
