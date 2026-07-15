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
  ...rest
}) {
  const generatedId = useId();
  const inputId = id || name || generatedId;

  const inputClasses = [
    'w-full font-sans',
    'border rounded-card',
    'px-4 py-2',
    'focus:outline-none focus:ring-2',
    error
      ? 'border-red-500 focus:ring-red-500'
      : 'border-border focus:ring-primary focus:border-primary',
  ].join(' ');

  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="font-sans font-medium text-ink text-sm">
          {label}
          {required && <span className="text-red-600"> *</span>}
        </label>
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
      {error ? (
        <p className="text-red-600 text-sm">{error}</p>
      ) : helperText ? (
        <p className="text-ink/60 text-sm">{helperText}</p>
      ) : null}
    </div>
  );
}