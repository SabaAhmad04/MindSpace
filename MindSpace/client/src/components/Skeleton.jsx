import React from 'react';

const Skeleton = ({ className = '', count = 1 }) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`loading-skeleton ${className}`} />
      ))}
    </div>
  );
};

export const CardSkeleton = () => (
  <div className="glass-card p-6 space-y-4">
    <div className="loading-skeleton h-4 w-1/3 rounded" />
    <div className="loading-skeleton h-8 w-1/2 rounded" />
    <div className="loading-skeleton h-3 w-2/3 rounded" />
  </div>
);

export const JournalSkeleton = () => (
  <div className="glass-card p-6 space-y-3">
    <div className="loading-skeleton h-4 w-1/4 rounded" />
    <div className="loading-skeleton h-6 w-3/4 rounded" />
    <div className="loading-skeleton h-20 w-full rounded" />
    <div className="flex gap-2">
      <div className="loading-skeleton h-6 w-16 rounded-full" />
      <div className="loading-skeleton h-6 w-16 rounded-full" />
    </div>
  </div>
);

export default Skeleton;
