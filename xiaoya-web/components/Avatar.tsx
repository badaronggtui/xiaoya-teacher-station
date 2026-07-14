type AvatarTone = "sage" | "sageDeep" | "honey" | "rose" | "ink3";

const tones: Record<AvatarTone, string> = {
  sage: "bg-sage text-white",
  sageDeep: "bg-sageDeep text-white",
  honey: "bg-honey text-white",
  rose: "bg-rose text-white",
  ink3: "bg-ink3 text-white",
};

// Auto color candidates per design system: 主色 / 深绿 / 蜂蜜 / 玫瑰
const palette: AvatarTone[] = ["sage", "sageDeep", "honey", "rose"];

function hashName(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = (h * 31 + name.charCodeAt(i)) >>> 0;
  }
  return h;
}

type AvatarProps = {
  name?: string;
  size?: number;
  className?: string;
  tone?: AvatarTone;
};

export default function Avatar({
  name = "?",
  size = 40,
  className = "",
  tone,
}: AvatarProps) {
  const resolvedTone = tone ?? palette[hashName(name) % palette.length];
  const initial = name.trim().slice(0, 1) || "?";
  return (
    <div
      className={`rounded-full flex items-center justify-center font-medium select-none ${tones[resolvedTone]} ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
      aria-hidden="true"
    >
      {initial}
    </div>
  );
}
