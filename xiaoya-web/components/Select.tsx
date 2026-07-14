import { SelectHTMLAttributes } from "react";

export type SelectOption = { value: string; label: string };

type SelectProps = {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  containerClassName?: string;
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, "size">;

export default function Select({
  label,
  error,
  options,
  placeholder,
  className = "",
  containerClassName = "",
  id,
  ...rest
}: SelectProps) {
  const selectId = id ?? rest.name;
  const hasError = Boolean(error);
  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-ink2">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`h-10 w-full cursor-pointer appearance-none rounded-btn border bg-surface bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat px-3 pr-9 text-sm text-ink outline-none transition-colors focus:border-sage focus:ring-2 focus:ring-sage/30 ${
          hasError ? "border-rose" : "border-border"
        } ${className}`}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236BA8A0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
        aria-invalid={hasError}
        {...rest}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hasError && <p className="text-xs text-rose">{error}</p>}
    </div>
  );
}
