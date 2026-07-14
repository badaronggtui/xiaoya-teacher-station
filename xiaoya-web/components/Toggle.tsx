"use client";

import { useState } from "react";

type ToggleProps = {
  defaultOn?: boolean;
  /** Controlled value. When provided the component is controlled. */
  on?: boolean;
  onChange?: (on: boolean) => void;
  disabled?: boolean;
  label: string;
};

export default function Toggle({
  defaultOn = false,
  on: controlled,
  onChange,
  disabled = false,
  label,
}: ToggleProps) {
  const [internal, setInternal] = useState(defaultOn);
  const isControlled = controlled !== undefined;
  const on = isControlled ? controlled : internal;

  const toggle = () => {
    if (disabled) return;
    const next = !on;
    if (!isControlled) setInternal(next);
    onChange?.(next);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={toggle}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:opacity-50 disabled:cursor-not-allowed ${
        on ? "bg-sage" : "bg-border"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
          on ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}
