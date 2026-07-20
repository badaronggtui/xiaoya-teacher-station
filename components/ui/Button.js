'use client';

import { forwardRef } from 'react';

const VARIANTS = {
  primary: 'bg-story text-ink font-semibold hover:brightness-95 border border-transparent',
  outline: 'bg-white text-ink border border-line hover:bg-cream',
  ghost: 'bg-transparent text-subink hover:bg-cream border border-transparent',
  coral: 'bg-coral text-white font-semibold hover:brightness-95 border border-transparent',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-9 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
};

function Spinner() {
  return (
    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 全站统一按钮：变体 + 尺寸 + loading 态 + 微交互（按下缩放、焦点环）。
 */
const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', loading = false, className = '', children, disabled, type = 'button', ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-story focus-visible:ring-offset-1 disabled:opacity-60 disabled:pointer-events-none ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
});

export default Button;
