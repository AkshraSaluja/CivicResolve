import React from 'react';

const VARIANT_CLASSES = {
  primary: 'bg-primary text-on-primary hover:shadow-lg hover:shadow-primary/20 active:scale-95 transition-all',
  secondary: 'bg-secondary text-on-secondary hover:shadow-lg hover:shadow-secondary/20 active:scale-95 transition-all',
  outline: 'bg-white border border-outline-variant text-primary hover:bg-surface-container-low transition-all active:scale-95',
  ghost: 'text-on-surface-variant hover:text-primary transition-colors',
  danger: 'bg-error text-on-error hover:bg-error/90 active:scale-95 transition-all',
};

const SIZE_CLASSES = {
  sm: 'text-xs px-3 py-1.5 rounded-lg gap-1.5 font-label-bold',
  md: 'text-sm px-5 py-2.5 rounded-xl gap-2 font-label-bold',
  lg: 'text-base px-8 py-4 rounded-2xl gap-3 font-headline-md',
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
    'inline-flex items-center justify-center font-label-bold cursor-pointer select-none',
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