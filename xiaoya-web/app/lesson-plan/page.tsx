import Page from "@/components/Page";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Chip from "@/components/Chip";
import { IconSparkle, IconPlan } from "@/components/Icons";

const outline = [
  { name: "教学目标", active: true },
  { name: "情境导入", active: false },
  { name: "初读感知", active: false },
  { name: "精读品味", active: false },
  { name: "拓展练习", active: false },
  { name: "课堂小结", active: false },
  { name: "布置作业", active: false },
];

const aiActions = [
  "生成教案大纲",
  "补充教学活动",
  "生成板书设计",
  "一键优化语言",
];

export default function LessonPlanPage() {
  return (
    <Page title="教案编辑器" fill>
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto lg:grid-cols-[260px_1fr_300px] lg:overflow-hidden">
        {/* Left: meta */}
        <Card className="overflow-y-auto p-4 lg:min-h-0">
          <h3 className="mb-4 text-sm font-medium text-ink">课程信息</h3>
          <dl className="space-y-4">
            <div>
              <dt className="mb-1.5 text-xs text-ink3">年级</dt>
              <dd>
                <Chip active>三年级</Chip>
              </dd>
            </div>
            <div>
              <dt className="mb-1.5 text-xs text-ink3">学科</dt>
              <dd>
                <Chip active>语文</Chip>
              </dd>
            </div>
            <div>
              <dt className="mb-1.5 text-xs text-ink3">课题</dt>
              <dd className="rounded-btn border border-border px-3 py-2 text-sm text-ink">
                《富饶的西沙群岛》
              </dd>
            </div>
            <div>
              <dt className="mb-1.5 text-xs text-ink3">标签</dt>
              <dd className="flex flex-wrap gap-2">
                <Chip>公开课</Chip>
                <Chip>单元复习</Chip>
                <Chip>重难点</Chip>
              </dd>
            </div>
          </dl>
        </Card>

        {/* Center: editor */}
        <Card className="flex min-h-0 flex-col overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <IconPlan className="h-5 w-5 text-sageDeep" />
              <h3 className="text-sm font-medium text-ink">教案正文</h3>
            </div>
            <Button size="sm" variant="secondary">
              保存草稿
            </Button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
            {/* outline */}
            <ul className="flex gap-2 overflow-x-auto border-b border-border p-3 lg:w-48 lg:flex-col lg:overflow-visible lg:border-b-0 lg:border-r">
              {outline.map((o) => (
                <li key={o.name}>
                  <button
                    type="button"
                    className={`whitespace-nowrap rounded-btn px-3 py-2 text-sm transition ${
                      o.active
                        ? "bg-sage/10 font-medium text-sageDeep"
                        : "text-ink2 hover:bg-canvas"
                    }`}
                  >
                    {o.name}
                  </button>
                </li>
              ))}
            </ul>
            {/* content */}
            <div className="min-h-0 flex-1 p-4">
              <label htmlFor="lesson-content" className="sr-only">
                教案内容
              </label>
              <textarea
                id="lesson-content"
                className="h-full min-h-[240px] w-full resize-none rounded-btn border border-border bg-canvas p-4 text-sm leading-relaxed text-ink placeholder:text-ink3 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
                placeholder="在此输入本节课的教学内容，或点击右侧 AI 助手生成草稿…"
                defaultValue={
                  "一、教学目标\n1. 认识“饶、优”等 10 个生字，会写“富、优”等 13 个字。\n2. 有感情地朗读课文，了解西沙群岛的风景与物产。"
                }
              />
            </div>
          </div>
        </Card>

        {/* Right: AI assistant */}
        <Card className="flex flex-col overflow-y-auto p-4 lg:min-h-0">
          <div className="mb-4 flex items-center gap-2 text-sageDeep">
            <IconSparkle className="h-5 w-5" />
            <h3 className="text-sm font-medium text-ink">AI 备课助手</h3>
          </div>
          <div className="space-y-2">
            {aiActions.map((a) => (
              <Button key={a} variant="secondary" fullWidth className="!justify-start">
                {a}
              </Button>
            ))}
          </div>
          <div className="mt-4 rounded-btn border border-sage/30 bg-sage/5 p-3 text-xs leading-relaxed text-ink2">
            <p className="mb-1 font-medium text-sageDeep">小芽建议</p>
            可在“精读品味”环节加入小组合作，让学生用思维导图梳理海底生物的特点，强化重难点。
          </div>
        </Card>
      </div>
    </Page>
  );
}
