import React from 'react';
import { ChevronDown } from 'lucide-react';

const sizes = {
  sm: 'h-9 text-sm',
  md: 'h-11 text-sm',
  lg: 'h-12 text-base',
};

const variants = {
  default: 'bg-gray-800 border-gray-700 focus:border-blue-500/50',
  subtle: 'bg-gray-900 border-gray-800 focus:border-gray-600',
  ghost: 'bg-transparent border-transparent hover:bg-gray-800/50',
};

const Select = React.forwardRef(({
  label,
  error,
  helperText,
  size = 'md',
  variant = 'default',
  className = '',
  fullWidth = true,
  leftIcon,
  children,
  ...props
}, ref) => {
  const id = props.id || props.name || Math.random().toString(36).slice(2);
  
  return (
    <div className={fullWidth ? 'w-full' : 'inline-block'}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            {leftIcon}
          </span>
        )}
        <select
          ref={ref}
          id={id}
          className={`
            ${fullWidth ? 'w-full' : ''}
            ${sizes[size] || sizes.md}
            ${leftIcon ? 'pl-10' : 'pl-3'}
            pr-10
            rounded-lg border text-white appearance-none
            focus:outline-none focus:ring-2 focus:ring-blue-500/50
            disabled:opacity-50 disabled:cursor-not-allowed
            ${variants[variant] || variants.default}
            ${error ? 'border-red-500/50 focus:ring-red-500/50' : ''}
            ${className}
          `}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error || helperText ? `${id}-description` : undefined}
          {...props}
        >
          {children}
        </select>
        <ChevronDown 
          size={18} 
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" 
        />
      </div>
      {(error || helperText) && (
        <p 
          id={`${id}-description`}
          className={`mt-1.5 text-sm ${error ? 'text-red-400' : 'text-gray-500'}`}
        >
          {error || helperText}
        </p>
      )}
    </div>
  );
});

Select.displayName = 'Select';

export default Select;
