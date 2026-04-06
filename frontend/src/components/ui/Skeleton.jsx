import React from 'react';

/**
 * Skeleton loading placeholder with shimmer animation
 */
const Skeleton = ({ className = '', variant = 'default' }) => {
  const variants = {
    default: 'rounded-md',
    circle: 'rounded-full',
    text: 'rounded h-4',
    button: 'rounded-lg h-11',
  };

  return (
    <div 
      className={`bg-gray-800 animate-pulse relative overflow-hidden ${variants[variant] || variants.default} ${className}`}
      aria-hidden="true"
    >
      {/* Shimmer effect */}
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-gray-700/30 to-transparent animate-shimmer" />
    </div>
  );
};

export const SkeletonText = ({ lines = 3, className = '' }) => (
  <div className={`space-y-2 ${className}`} aria-hidden="true">
    {Array.from({ length: lines }).map((_, i) => (
      <Skeleton key={i} className={`h-3 ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
    ))}
  </div>
);

export const SkeletonCard = ({ className = '' }) => (
  <div className={`rounded-2xl border border-gray-800 bg-gray-900/70 p-6 ${className}`} aria-hidden="true">
    <Skeleton className="h-5 w-1/3 mb-4" />
    <SkeletonText lines={3} />
    <Skeleton className="h-10 w-24 mt-4 rounded-lg" />
  </div>
);

export const SkeletonTable = ({ rows = 5, columns = 4 }) => (
  <div className="space-y-2" aria-hidden="true">
    {/* Header */}
    <div className="flex gap-4 pb-2 border-b border-gray-800">
      {Array.from({ length: columns }).map((_, i) => (
        <Skeleton key={i} className="h-4 flex-1" />
      ))}
    </div>
    {/* Rows */}
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex gap-4 py-3">
        {Array.from({ length: columns }).map((_, j) => (
          <Skeleton key={j} className="h-4 flex-1" />
        ))}
      </div>
    ))}
  </div>
);

export const SkeletonChart = ({ height = 256 }) => (
  <div className="relative" aria-hidden="true">
    <Skeleton className="w-full" style={{ height }} />
    <div className="absolute bottom-4 left-4 right-4 flex justify-between">
      {Array.from({ length: 7 }).map((_, i) => (
        <Skeleton key={i} className="h-3 w-8" />
      ))}
    </div>
  </div>
);

export const SkeletonAvatar = ({ size = 40 }) => (
  <Skeleton className="rounded-full" style={{ width: size, height: size }} />
);

export const SkeletonButton = ({ width = 100 }) => (
  <Skeleton className="h-11 rounded-lg" style={{ width }} />
);

export default Skeleton;
