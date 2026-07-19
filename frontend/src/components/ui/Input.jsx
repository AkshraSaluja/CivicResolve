import React, { useId } from 'react';

export default function Input({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  helperText,
  required = false,
  placeholder,
  id,
  className = '',
  icon,
  ...rest
}) {
  const generatedId = useId();
  const inputId = id || name || generatedId;

  const inputClasses = [
    'w-full font-body-md text-on-surface bg-surface-container-lowest transition-all',
    'border rounded-xl px-4 py-3 text-sm placeholder:text-on-surface-variant/40',
    'focus:outline-none focus:ring-2',
    icon ? 'pl-11' : '',
    error
      ? 'border-error focus:ring-error/20 focus:border-error'
      : 'border-outline-variant/60 focus:ring-primary/20 focus:border-primary',
  ].join(' ');

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={inputId} className="block font-label-bold text-on-surface text-sm">
          {label}
          {required && <span className="text-error"> *</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && (
          <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-xl pointer-events-none">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className={inputClasses}
          {...rest}
        />
      </div>
      {error ? (
        <p className="text-error text-xs font-body-sm mt-1">{error}</p>
      ) : helperText ? (
        <p className="text-on-surface-variant/70 text-xs font-body-sm mt-1">{helperText}</p>
      ) : null}
    </div>
  );
}