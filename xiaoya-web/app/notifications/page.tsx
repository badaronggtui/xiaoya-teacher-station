import Page from "@/components/Page";
import Card from "@/components/Card";

const notifications = [
  {
    dot: "bg-sage",
    kind: "AI",
    title: "小芽已生成《富饶的西沙群岛》教案草稿",
    desc: "点击查看并继续编辑。",
    time: "10 分钟前",
  },
  {
    dot: "bg-rose",
    kind: "安全",
    title: "新设备登录提醒",
    desc: "您在北京的 iPad 上登录了账号，如非本人操作请修改密码。",
    time: "1 小时前",
  },
  {
    dot: "bg-honey",
    kind: "教务",
    title: "本周五前提交单元测试卷",
    desc: "教务通知：三（2）班月考卷请于周五 18:00 前上传。",
    time: "今天 09:20",
  },
  {
    dot: "bg-sage",
    kind: "AI",
    title: "班级学情周报已生成",
    desc: "三（2）班本周平均分 87.5，较上周提升 3.2 分。",
    time: "今天 08:00",
  },
  {
    dot: "bg-honey",
    kind: "教务",
    title: "公开课安排确认",
    desc: "您的校级公开课已排至本周三第 2 节。",
    time: "昨天 15:30",
  },
  {
    dot: "bg-rose",
    kind: "系统",
    title: "二次验证已开启",
    desc: "您的账号安全等级已提升。",
    time: "昨天 11:05",
  },
];

export default function NotificationsPage() {
  return (
    <Page title="消息中心">
      <Card className="divide-y divide-border">
        {notifications.map((n, i) => (
          <div key={i} className="flex gap-3 p-4 sm:p-5">
            <span className={`mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full ${n.dot}`} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-medium text-ink">{n.title}</h3>
                <span className="rounded-full bg-canvas px-2 py-0.5 text-xs text-ink3">
                  {n.kind}
                </span>
              </div>
              <p className="mt-1 text-sm text-ink2">{n.desc}</p>
              <p className="mt-1.5 text-xs text-ink3">{n.time}</p>
            </div>
          </div>
        ))}
      </Card>
    </Page>
  );
}
