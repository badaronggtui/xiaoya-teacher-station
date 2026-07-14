import { InputHTMLAttributes } from "react";

type InputProps = {
  label?: string;
  error?: string;
  containerClassName?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "size">;

export default function Input({
  label,
  error,
  className = "",
  containerClassName = "",
  id,
  ...rest
}: InputProps) {
  const inputId = id ?? rest.name;
  const hasError = Boolean(error);
  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-ink2">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`h-10 w-full rounded-btn border bg-surface px-3 text-sm text-ink placeholder:text-ink3 outline-none transition-colors focus:border-sage focus:ring-2 focus:ring-sage/30 ${
          hasError ? "border-rose" : "border-border"
        } ${className}`}
        aria-invalid={hasError}
        {...rest}
      />
      {hasError && <p className="text-xs text-rose">{error}</p>}
    </div>
  );
}
