import React from 'react';

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-surface-container-lowest border border-outline-variant/40 rounded-3xl shadow-sm p-6 ${className}`}>
      {children}
    </div>
  );
}

const BADGE_VARIANT_CLASSES = {
  'status-submitted': 'bg-surface-container-high text-on-surface-variant',
  'status-acknowledged': 'bg-primary-fixed text-on-primary-fixed-variant border border-primary-fixed-dim/40',
  'status-in_progress': 'bg-secondary-container text-on-secondary-container font-medium',
  'status-resolved': 'bg-secondary text-on-secondary font-medium',
  'priority-low': 'bg-surface-container-low text-on-surface-variant',
  'priority-medium': 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  'priority-high': 'bg-error-container text-on-error-container font-semibold',
  'priority-critical': 'bg-error text-on-error font-semibold animate-pulse',
};

export function Badge({ children, variant, status, priority }) {
  let effectiveVariant = variant;
  if (!effectiveVariant && status) {
    effectiveVariant = `status-${status}`;
  } else if (!effectiveVariant && priority) {
    effectiveVariant = `priority-${priority}`;
  }

  const variantClasses = BADGE_VARIANT_CLASSES[effectiveVariant] || 'bg-surface-container text-on-surface-variant';
  const labelText = typeof children === 'string' ? children.replace(/_/g, ' ') : children;

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-label-caps tracking-wider uppercase ${variantClasses}`}
    >
      {labelText}
    </span>
  );
}