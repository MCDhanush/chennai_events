import React from 'react';

// Base skeleton pulse block
const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`skeleton ${className}`} />
);

// Service card skeleton
export const ServiceCardSkeleton: React.FC = () => (
  <div className="glass-card overflow-hidden">
    <Skeleton className="w-full h-52" />
    <div className="p-5 space-y-3">
      <Skeleton className="h-3 w-20 rounded-full" />
      <Skeleton className="h-5 w-3/4 rounded" />
      <Skeleton className="h-4 w-full rounded" />
      <Skeleton className="h-4 w-5/6 rounded" />
      <div className="flex gap-2 pt-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="h-10 w-full rounded-lg mt-2" />
    </div>
  </div>
);

// Service grid skeleton (6 cards)
export const ServicesGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <ServiceCardSkeleton key={i} />
    ))}
  </div>
);

// Service detail skeleton
export const ServiceDetailSkeleton: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
    <Skeleton className="h-4 w-32 rounded mb-8" />
    <div className="grid lg:grid-cols-2 gap-12">
      {/* Left - image */}
      <div className="space-y-4">
        <Skeleton className="w-full h-[400px] lg:h-[500px] rounded-2xl" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      </div>
      {/* Right - content */}
      <div className="space-y-6">
        <div className="space-y-4">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-12 w-3/4 rounded" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-2/3 rounded" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-5 w-40 rounded" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
        <div className="flex gap-4">
          <Skeleton className="h-14 flex-1 rounded-lg" />
          <Skeleton className="h-14 flex-1 rounded-lg" />
        </div>
      </div>
    </div>
  </div>
);

// Inquiry table row skeleton
export const InquiryRowSkeleton: React.FC = () => (
  <tr>
    <td className="px-4 py-3"><Skeleton className="h-4 w-28 rounded" /></td>
    <td className="px-4 py-3"><Skeleton className="h-4 w-36 rounded" /></td>
    <td className="px-4 py-3"><Skeleton className="h-4 w-24 rounded" /></td>
    <td className="px-4 py-3"><Skeleton className="h-4 w-32 rounded" /></td>
    <td className="px-4 py-3"><Skeleton className="h-6 w-20 rounded-full" /></td>
    <td className="px-4 py-3"><Skeleton className="h-8 w-28 rounded-lg" /></td>
  </tr>
);

// Admin service row skeleton
export const ServiceRowSkeleton: React.FC = () => (
  <tr>
    <td className="px-4 py-3">
      <div className="flex items-center gap-3">
        <Skeleton className="w-12 h-12 rounded-lg shrink-0" />
        <Skeleton className="h-4 w-32 rounded" />
      </div>
    </td>
    <td className="px-4 py-3"><Skeleton className="h-4 w-20 rounded" /></td>
    <td className="px-4 py-3"><Skeleton className="h-4 w-24 rounded" /></td>
    <td className="px-4 py-3"><Skeleton className="h-6 w-16 rounded-full" /></td>
    <td className="px-4 py-3">
      <div className="flex gap-2">
        <Skeleton className="h-8 w-16 rounded-lg" />
        <Skeleton className="h-8 w-16 rounded-lg" />
      </div>
    </td>
  </tr>
);

export default Skeleton;
