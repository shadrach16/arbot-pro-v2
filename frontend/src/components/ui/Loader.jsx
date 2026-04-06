import React from 'react';

const sizes = {
  xs: 'h-3 w-3 border',
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-8 w-8 border-2',
  xl: 'h-12 w-12 border-3',
};

const variants = {
  default: 'border-gray-400 border-t-transparent',
  primary: 'border-blue-500 border-t-transparent',
  white: 'border-white/70 border-t-transparent',
};

const Loader = ({ 
  size = 'md', 
  variant = 'default',
  className = '',
  label = 'Loading',
}) => (
  <span
    className={`inline-block animate-spin rounded-full ${sizes[size] || sizes.md} ${variants[variant] || variants.default} ${className}`}
    role="status"
    aria-label={label}
  >
    <span className="sr-only">{label}</span>
  </span>
);

// Full page loader
export const PageLoader = ({ message = 'Loading...' }) => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-gray-950">
    <Loader size="xl" variant="primary" />
    <p className="mt-4 text-gray-400 text-sm">{message}</p>
  </div>
);

// Inline loader with text
export const InlineLoader = ({ text = 'Loading...' }) => (
  <div className="flex items-center gap-2 text-gray-400">
    <Loader size="sm" />
    <span className="text-sm">{text}</span>
  </div>
);

// Overlay loader
export const OverlayLoader = ({ message }) => (
  <div className="absolute inset-0 bg-gray-950/80 backdrop-blur-sm flex items-center justify-center z-50 rounded-inherit">
    <div className="text-center">
      <Loader size="lg" variant="primary" />
      {message && <p className="mt-3 text-gray-400 text-sm">{message}</p>}
    </div>
  </div>
);

export default Loader;
