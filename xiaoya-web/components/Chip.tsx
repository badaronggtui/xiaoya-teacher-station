import { ReactNode } from "react";

type ChipProps = {
  children: ReactNode;
  /** Selected state: 主色底白字 (spec). */
  selected?: boolean;
  /** Backward-compatible alias of `selected` used by existing pages. */
  active?: boolean;
  className?: string;
};

export default function Chip({
  children,
  selected,
  active = false,
  className = "",
}: ChipProps) {
  const on = selected ?? active;
  return (
    <span
      className={`inline-flex cursor-default select-none items-center rounded-full border px-3 py-1 text-sm transition-colors ${
        on
          ? "border-sage bg-sage text-white"
          : "border-border bg-surface text-ink2 hover:bg-canvas"
      } ${className}`}
    >
      {children}
    </span>
  );
}
