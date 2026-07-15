import React from 'react';

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-surface border border-border rounded-card shadow-sm p-6 ${className}`}>
      {children}
    </div>
  );
}

const BADGE_VARIANT_CLASSES = {
  'status-submitted': 'bg-gray-100 text-gray-700',
  'status-acknowledged': 'bg-blue-100 text-blue-700',
  'status-in_progress': 'bg-yellow-100 text-yellow-800',
  'status-resolved': 'bg-green-100 text-green-700',
  'priority-low': 'bg-gray-100 text-gray-600',
  'priority-medium': 'bg-amber-100 text-amber-700',
  'priority-high': 'bg-orange-100 text-orange-700',
  'priority-critical': 'bg-accent/10 text-accent font-semibold',
};

export function Badge({ children, variant }) {
  const variantClasses = BADGE_VARIANT_CLASSES[variant] || BADGE_VARIANT_CLASSES['status-submitted'];

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${variantClasses}`}
    >
      {children}
    </span>
  );
}