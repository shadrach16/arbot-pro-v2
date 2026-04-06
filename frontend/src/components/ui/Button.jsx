import React from 'react';

const variants = {
  primary: 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-sm',
  secondary: 'border border-gray-700 text-gray-200 hover:bg-gray-800 active:bg-gray-700',
  ghost: 'text-gray-300 hover:bg-gray-800 active:bg-gray-700',
  danger: 'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white shadow-sm',
  outline: 'border border-blue-500 text-blue-400 hover:bg-blue-500/10 active:bg-blue-500/20',
};

const sizes = {
  sm: 'h-9 px-3 text-sm min-w-[44px]',
  md: 'h-11 px-4 text-sm min-w-[44px]',
  lg: 'h-12 px-6 text-base min-w-[44px]',
  icon: 'h-11 w-11 p-0',
};

const Button = React.forwardRef(
  ({
    children,
    className = '',
    variant = 'primary',
    size = 'md',
    type = 'button',
    loading = false,
    disabled,
    'aria-label': ariaLabel,
    ...props
  }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium 
        transition-all duration-150 ease-out 
        focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950
        disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
        touch-manipulation select-none
        ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      aria-busy={loading ? 'true' : undefined}
      aria-disabled={disabled || loading ? 'true' : undefined}
      aria-label={ariaLabel}
      {...props}
    >
      {loading ? (
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
      ) : null}
      {loading ? <span className="opacity-70">{children}</span> : children}
    </button>
  )
);

Button.displayName = 'Button';

export default Button;
