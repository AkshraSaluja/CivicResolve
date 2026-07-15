// frontend/src/components/ui/Button.jsx
//
// Design tokens (tailwind.config.js) — use ONLY these, never invent new ones:
// colors: primary (#1D4E5F), primary-dark (#143842), accent (#E2712B, priority/alerts ONLY),
//         ink (#0F1A2A), surface (#FFFFFF), background (#F2F5F4), border (#D8DEDC)
// fonts:  font-display (Fraunces, headings only), font-sans (Inter, everything else)
// radius: rounded-card
import React from 'react';

const VARIANT_CLASSES = {
  primary: 'bg-primary text-white hover:bg-primary-dark',
  secondary: 'bg-surface text-ink border border-border hover:bg-background',
  outline: 'border-2 border-primary text-primary hover:bg-primary hover:text-white',
  danger: 'bg-red-600 text-white hover:bg-red-700',
};

const SIZE_CLASSES = {
  sm: 'text-sm px-3 py-1.5 gap-1.5',
  md: 'text-base px-4 py-2 gap-2',
  lg: 'text-lg px-6 py-3 gap-2.5',
};

const SPINNER_SIZE_CLASSES = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

function Spinner({ sizeClass }) {
  return (
    <svg
      className={`animate-spin ${sizeClass}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}

/**
 * Button
 *
 * Design-token-driven button used across CivicResolve.
 *
 * @param {'primary'|'secondary'|'outline'|'danger'} [variant='primary']
 * @param {'sm'|'md'|'lg'} [size='md']
 * @param {boolean} [isLoading=false] - shows an inline spinner and disables the button
 * @param {boolean} [disabled=false]
 * @param {React.ReactNode} [icon] - optional icon rendered before the label
 * @param {React.ReactNode} children
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  icon,
  children,
  className = '',
  type = 'button',
  ...rest
}) {
  const isDisabled = disabled || isLoading;

  const classes = [
    'inline-flex items-center justify-center font-sans font-medium',
    'rounded-card',
    'transition-colors duration-150',
    'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      aria-disabled={isDisabled || undefined}
      {...rest}
    >
      {isLoading ? (
        <Spinner sizeClass={SPINNER_SIZE_CLASSES[size] || SPINNER_SIZE_CLASSES.md} />
      ) : (
        icon && <span className="inline-flex shrink-0">{icon}</span>
      )}
      {children && <span>{children}</span>}
    </button>
  );
}