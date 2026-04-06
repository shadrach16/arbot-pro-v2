import React from 'react';

/**
 * Skeleton Loader Components
 * Provides visual feedback during loading states
 */

// Basic skeleton with customizable shape and animation
export const Skeleton = ({ className = '', animate = true }) => (
  <div 
    className={`bg-[#383241] rounded ${animate ? 'animate-pulse' : ''} ${className}`}
  />
);

// Text skeleton - for text lines
export const SkeletonText = ({ lines = 1, className = '' }) => (
  <div className={`space-y-2 ${className}`}>
    {Array.from({ length: lines }).map((_, i) => (
      <Skeleton 
        key={i} 
        className={`h-4 ${i === lines - 1 && lines > 1 ? 'w-3/4' : 'w-full'}`} 
      />
    ))}
  </div>
);

// Circle skeleton - for avatars/icons
export const SkeletonCircle = ({ size = 40, className = '' }) => (
  <Skeleton 
    className={`rounded-full ${className}`} 
    style={{ width: size, height: size }} 
  />
);

// Token row skeleton - for token lists
export const SkeletonTokenRow = () => (
  <div className="flex items-center justify-between p-4 bg-[#1a1a2e] rounded-2xl border border-[#383241]">
    <div className="flex items-center gap-4">
      <SkeletonCircle size={40} />
      <div className="space-y-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
    <div className="text-right space-y-2">
      <Skeleton className="h-4 w-20 ml-auto" />
      <Skeleton className="h-3 w-16 ml-auto" />
    </div>
  </div>
);

// Swap card skeleton
export const SkeletonSwapCard = () => (
  <div className="bg-[#27262c] rounded-[32px] border border-[#383241] p-6 space-y-4">
    {/* Header */}
    <div className="flex justify-between items-center">
      <Skeleton className="h-6 w-24" />
      <div className="flex gap-2">
        <Skeleton className="h-8 w-8 rounded-lg" />
        <Skeleton className="h-8 w-8 rounded-lg" />
      </div>
    </div>
    
    {/* From Input */}
    <div className="bg-[#121212] p-5 rounded-[24px] space-y-3">
      <div className="flex justify-between">
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-20" />
      </div>
      <div className="flex justify-between items-center">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-10 w-28 rounded-full" />
      </div>
    </div>

    {/* Swap Button */}
    <div className="flex justify-center">
      <Skeleton className="h-10 w-10 rounded-xl" />
    </div>

    {/* To Input */}
    <div className="bg-[#121212] p-5 rounded-[24px] space-y-3">
      <div className="flex justify-between">
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-20" />
      </div>
      <div className="flex justify-between items-center">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-10 w-28 rounded-full" />
      </div>
    </div>

    {/* Action Button */}
    <Skeleton className="h-14 w-full rounded-[24px]" />
  </div>
);

// Stats card skeleton
export const SkeletonStatCard = () => (
  <div className="bg-[#13131a] p-5 rounded-2xl border border-[#383241]">
    <Skeleton className="h-3 w-20 mb-2" />
    <Skeleton className="h-8 w-24 mb-1" />
    <Skeleton className="h-3 w-16" />
  </div>
);

// Table row skeleton
export const SkeletonTableRow = ({ columns = 5 }) => (
  <div className="flex items-center justify-between p-4 border-b border-[#383241]/50">
    {Array.from({ length: columns }).map((_, i) => (
      <Skeleton 
        key={i} 
        className={`h-4 ${i === 0 ? 'w-8' : i === columns - 1 ? 'w-16' : 'w-20'}`} 
      />
    ))}
  </div>
);

// Price skeleton - for inline price display
export const SkeletonPrice = ({ className = '' }) => (
  <Skeleton className={`h-4 w-16 inline-block ${className}`} />
);

// Balance skeleton
export const SkeletonBalance = ({ className = '' }) => (
  <div className={`inline-flex items-center gap-1 ${className}`}>
    <Skeleton className="h-4 w-12" />
    <Skeleton className="h-3 w-8" />
  </div>
);

// Full page loader
export const PageLoader = ({ message = 'Loading...' }) => (
  <div className="min-h-screen bg-gradient-to-b from-[#0c0c1d] to-[#08060B] flex items-center justify-center">
    <div className="text-center">
      <div className="w-12 h-12 border-4 border-[#1fc7d4] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      <p className="text-[#b8add2] font-medium">{message}</p>
    </div>
  </div>
);

// Inline spinner
export const Spinner = ({ size = 16, className = '' }) => (
  <div 
    className={`border-2 border-current border-t-transparent rounded-full animate-spin ${className}`}
    style={{ width: size, height: size }}
  />
);

export default {
  Skeleton,
  SkeletonText,
  SkeletonCircle,
  SkeletonTokenRow,
  SkeletonSwapCard,
  SkeletonStatCard,
  SkeletonTableRow,
  SkeletonPrice,
  SkeletonBalance,
  PageLoader,
  Spinner
};
