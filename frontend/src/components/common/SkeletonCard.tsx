import React from 'react';

export const SkeletonCard: React.FC<{ lines?: number; className?: string }> = ({
  lines = 3,
  className = '',
}) => (
  <div className={`card-vv p-6 animate-pulse ${className}`} aria-hidden="true">
    <div className="h-5 w-1/3 rounded-full bg-borderline/70 mb-4" />
    {Array.from({ length: lines }).map((_, idx) => (
      <div
        key={idx}
        className={`h-3.5 rounded-full bg-borderline/50 mb-2.5 ${
          idx === lines - 1 ? 'w-2/3' : 'w-full'
        }`}
      />
    ))}
  </div>
);
