type Tone = "sage" | "honey" | "rose";

const fills: Record<Tone, string> = {
  sage: "bg-sage",
  honey: "bg-honey",
  rose: "bg-rose",
};

type ProgressProps = {
  value: number;
  tone?: Tone;
};

export default function Progress({ value, tone = "sage" }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className="h-2 w-full rounded-full bg-border"
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-2 rounded-full ${fills[tone]}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
