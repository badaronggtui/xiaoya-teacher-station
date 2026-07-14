import { ReactNode } from "react";

type Tone = "sage" | "honey" | "rose" | "ink3";

const toneBg: Record<Tone, string> = {
  sage: "bg-sage/10 text-sageDeep",
  honey: "bg-honey/15 text-honey",
  rose: "bg-rose/15 text-rose",
  ink3: "bg-ink3/15 text-ink3",
};

type StatCardProps = {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
  tone?: Tone;
};

export default function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "sage",
}: StatCardProps) {
  return (
    <div className="rounded-card border border-border bg-surface p-4 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-ink2">{label}</span>
        {icon && (
          <span
            className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-btn ${toneBg[tone]}`}
          >
            {icon}
          </span>
        )}
      </div>
      <p className="mt-2 font-display text-2xl font-semibold leading-none text-ink">
        {value}
      </p>
      {hint && <p className="mt-2 text-xs text-ink3">{hint}</p>}
    </div>
  );
}
