import React from 'react';
import { X } from 'lucide-react';

const variants = {
  success: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  warning: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  danger: 'bg-red-500/15 text-red-300 border-red-500/30',
  info: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  neutral: 'bg-gray-500/15 text-gray-300 border-gray-500/30',
  primary: 'bg-blue-600/20 text-blue-300 border-blue-500/30',
};

const dotColors = {
  success: 'bg-emerald-400',
  warning: 'bg-amber-400',
  danger: 'bg-red-400',
  info: 'bg-blue-400',
  neutral: 'bg-gray-400',
  primary: 'bg-blue-500',
};

const sizes = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm',
};

const Badge = ({ 
  children, 
  variant = 'neutral', 
  size = 'md',
  dot = false,
  pulse = false,
  removable = false,
  onRemove,
  icon,
  className = '', 
  ...props 
}) => (
  <span
    className={`
      inline-flex items-center font-semibold border rounded-full gap-1.5
      ${variants[variant] || variants.neutral} 
      ${sizes[size] || sizes.md}
      ${className}
    `}
    {...props}
  >
    {dot && (
      <span className="relative">
        <span className={`w-2 h-2 rounded-full ${dotColors[variant] || dotColors.neutral}`} />
        {pulse && (
          <span className={`absolute inset-0 rounded-full ${dotColors[variant] || dotColors.neutral} animate-ping`} />
        )}
      </span>
    )}
    {icon && <span className="-ml-0.5">{icon}</span>}
    {children}
    {removable && (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemove?.();
        }}
        className="-mr-1 ml-0.5 p-0.5 rounded hover:bg-white/10 transition-colors"
        aria-label="Remove"
      >
        <X size={12} />
      </button>
    )}
  </span>
);

// Status badge with dot
export const StatusBadge = ({ status, children }) => {
  const statusMap = {
    online: { variant: 'success', pulse: true },
    offline: { variant: 'neutral', pulse: false },
    busy: { variant: 'warning', pulse: false },
    error: { variant: 'danger', pulse: true },
  };
  const { variant, pulse } = statusMap[status] || statusMap.offline;
  return <Badge variant={variant} dot pulse={pulse}>{children}</Badge>;
};

export default Badge;
