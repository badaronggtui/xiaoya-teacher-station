import Page from "@/components/Page";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Chip from "@/components/Chip";
import Input from "@/components/Input";
import Select from "@/components/Select";
import Toggle from "@/components/Toggle";
import Avatar from "@/components/Avatar";
import StatCard from "@/components/StatCard";
import Progress from "@/components/Progress";
import InteractionStates from "@/components/states";
import {
  Home,
  Doc,
  Chart,
  Calendar,
  Bell,
  User,
  Search,
  Settings,
} from "@/components/Icons";

export default function ComponentsShowcase() {
  const gradeOptions = [
    { value: "g3", label: "三年级" },
    { value: "g4", label: "四年级" },
    { value: "g5", label: "五年级" },
  ];

  const icons = [
    { C: Home, name: "Home" },
    { C: Doc, name: "Doc" },
    { C: Chart, name: "Chart" },
    { C: Calendar, name: "Calendar" },
    { C: Bell, name: "Bell" },
    { C: User, name: "User" },
    { C: Search, name: "Search" },
    { C: Settings, name: "Settings" },
  ];

  return (
    <Page title="设计系统 · 组件展示">
      <div className="mx-auto max-w-canvas space-y-10">
        {/* Buttons */}
        <section>
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">
            Button 按钮
          </h2>
          <Card padding="md" className="flex flex-wrap items-center gap-3">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button loading>Saving</Button>
            <Button disabled>Disabled</Button>
          </Card>
        </section>

        {/* Form controls */}
        <section>
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">
            Input / Select
          </h2>
          <Card padding="md" className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Input label="班级名称" placeholder="如：三年级二班" />
            <Select label="年级" options={gradeOptions} placeholder="请选择" />
            <Input
              label="学号"
              defaultValue="202401"
              error="学号格式不正确"
            />
          </Card>
        </section>

        {/* Toggle */}
        <section>
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">
            Toggle 开关
          </h2>
          <Card padding="md" className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3">
              <Toggle label="新消息提醒" defaultOn />
              <span className="text-sm text-ink2">开 (主色)</span>
            </div>
            <div className="flex items-center gap-3">
              <Toggle label="已关闭" />
              <span className="text-sm text-ink2">关 (灰)</span>
            </div>
            <div className="flex items-center gap-3">
              <Toggle label="已锁定" disabled defaultOn />
              <span className="text-sm text-ink2">禁用</span>
            </div>
          </Card>
        </section>

        {/* Chip */}
        <section>
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">
            Chip 标签
          </h2>
          <Card padding="md" className="flex flex-wrap items-center gap-3">
            <Chip selected>已选中</Chip>
            <Chip>未选中</Chip>
            <Chip selected>语文</Chip>
            <Chip>数学</Chip>
          </Card>
        </section>

        {/* Avatar */}
        <section>
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">
            Avatar 头像（按名哈希取色）
          </h2>
          <Card padding="md" className="flex flex-wrap items-center gap-3">
            <Avatar name="李梓萱" size={40} />
            <Avatar name="王浩然" size={40} />
            <Avatar name="张可欣" size={40} />
            <Avatar name="陈思远" size={40} />
            <Avatar name="巴老师" size={56} />
          </Card>
        </section>

        {/* StatCard + Progress */}
        <section>
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">
            StatCard / Progress
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="备课总数" value="128" hint="本周 +12" tone="sage" />
            <StatCard label="课件生成" value="64" hint="本周 +8" tone="honey" />
            <StatCard label="待批改" value="9" hint="需尽快处理" tone="rose" />
            <StatCard label="活跃学生" value="356" hint="覆盖率 92%" tone="ink3" />
          </div>
          <Card padding="md" className="mt-4 space-y-4">
            <Progress value={92} />
            <Progress value={65} tone="honey" />
            <Progress value={40} tone="rose" />
          </Card>
        </section>

        {/* Icons */}
        <section>
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">
            Icons 图标库（stroke 主色）
          </h2>
          <Card padding="md" className="flex flex-wrap items-center gap-6">
            {icons.map(({ C, name }) => (
              <div
                key={name}
                className="flex flex-col items-center gap-2 text-ink3"
              >
                <C size={28} />
                <span className="text-xs">{name}</span>
              </div>
            ))}
          </Card>
        </section>

        {/* Interaction states */}
        <section>
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">
            交互状态规范（第12页）
          </h2>
          <InteractionStates />
        </section>
      </div>
    </Page>
  );
}
