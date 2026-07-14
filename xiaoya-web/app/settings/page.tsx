import Page from "@/components/Page";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Toggle from "@/components/Toggle";
import { IconUser, IconBell, IconSettings, IconBook } from "@/components/Icons";

const nav = [
  { name: "账号安全", icon: IconUser, active: true },
  { name: "消息通知", icon: IconBell, active: false },
  { name: "偏好设置", icon: IconSettings, active: false },
  { name: "关于小芽", icon: IconBook, active: false },
];

const accountRows = [
  { label: "手机号", value: "138****1234", action: "更换" },
  { label: "邮箱", value: "未绑定", action: "绑定", muted: true },
  { label: "登录密码", value: "已设置", action: "修改" },
];

export default function SettingsPage() {
  return (
    <Page title="设置中心">
      <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
        {/* Nav */}
        <Card className="h-fit p-2">
          <nav className="space-y-1">
            {nav.map((n) => {
              const Icon = n.icon;
              return (
                <button
                  key={n.name}
                  type="button"
                  className={`flex w-full items-center gap-3 rounded-btn px-3 py-2.5 text-sm transition ${
                    n.active
                      ? "bg-sage/10 font-medium text-sageDeep"
                      : "text-ink2 hover:bg-canvas"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {n.name}
                </button>
              );
            })}
          </nav>
        </Card>

        {/* Panels */}
        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="mb-4 text-base font-medium text-ink">账号安全</h3>
            <ul className="divide-y divide-border">
              {accountRows.map((r) => (
                <li
                  key={r.label}
                  className="flex items-center justify-between py-3.5"
                >
                  <div>
                    <p className="text-sm text-ink2">{r.label}</p>
                    <p
                      className={`font-display text-sm font-medium ${
                        r.muted ? "text-ink3" : "text-ink"
                      }`}
                    >
                      {r.value}
                    </p>
                  </div>
                  <Button size="sm" variant="secondary">
                    {r.action}
                  </Button>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5">
            <h3 className="mb-4 text-base font-medium text-ink">安全设置</h3>
            <ul className="divide-y divide-border">
              <li className="flex items-center justify-between py-3.5">
                <div>
                  <p className="text-sm text-ink">新设备登录提醒</p>
                  <p className="text-xs text-ink3">在新设备登录时发送通知</p>
                </div>
                <Toggle defaultOn label="新设备登录提醒" />
              </li>
              <li className="flex items-center justify-between py-3.5">
                <div>
                  <p className="text-sm text-ink">二次验证</p>
                  <p className="text-xs text-ink3">登录时额外验证身份</p>
                </div>
                <Toggle defaultOn label="二次验证" />
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </Page>
  );
}
