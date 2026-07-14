import { ReactNode } from "react";
import Card from "./Card";
import Button from "./Button";
import Chip from "./Chip";
import Input from "./Input";
import Progress from "./Progress";
import Avatar from "./Avatar";
import Toggle from "./Toggle";
import { Doc, IconCheck } from "./Icons";

function Block({
  title,
  desc,
  children,
}: {
  title: string;
  desc: string;
  children: ReactNode;
}) {
  return (
    <Card padding="md" className="flex flex-col gap-4">
      <div>
        <h3 className="text-base font-semibold text-ink">{title}</h3>
        <p className="text-xs text-ink3">{desc}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </Card>
  );
}

export default function InteractionStates() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {/* 1. Empty */}
      <Block title="空态 Empty" desc="无数据时的占位引导">
        <div className="flex w-full flex-col items-center gap-3 rounded-card border border-dashed border-border bg-canvas py-10 text-center">
          <Doc size={36} className="opacity-60" />
          <p className="text-sm text-ink2">还没有任何备课记录</p>
          <Button size="sm">创建第一份</Button>
        </div>
      </Block>

      {/* 2. Loading */}
      <Block title="加载 Loading" desc="异步操作进行中 / 进度反馈">
        <Button loading>生成教案</Button>
        <div className="flex w-full items-center gap-3">
          <Progress value={65} />
          <span className="font-display text-sm text-ink2">65%</span>
        </div>
      </Block>

      {/* 3. Error */}
      <Block title="错误 Error" desc="输入校验 / 请求失败">
        <Input
          label="班级名称"
          defaultValue="三年@"
          error="班级名称只能包含中英文和数字"
        />
      </Block>

      {/* 4. Success */}
      <Block title="成功 Success" desc="操作完成的正向反馈">
        <div className="flex w-full items-center gap-3 rounded-card border border-sage bg-sage/10 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage text-white">
            <IconCheck />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">课件已生成</p>
            <p className="text-xs text-ink3">已保存至「我的资源」</p>
          </div>
        </div>
      </Block>

      {/* 5. HoverSelected */}
      <Block title="悬浮选中 HoverSelected" desc="可选项的高亮 / 选中态">
        <Chip selected>三年级</Chip>
        <Card
          padding="sm"
          hover
          className="border-sage ring-2 ring-sage/30"
        >
          选中的卡片
        </Card>
        <Avatar name="李梓萱" size={40} />
      </Block>

      {/* 6. Disabled */}
      <Block title="禁用 Disabled" desc="不可操作态">
        <Button disabled>不可点击</Button>
        <Input label="学号" defaultValue="202401" disabled />
        <Chip className="pointer-events-none opacity-50">已归档</Chip>
        <Toggle label="已锁定" disabled defaultOn />
      </Block>
    </div>
  );
}
