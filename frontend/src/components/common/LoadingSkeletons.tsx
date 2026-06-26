import React from 'react';

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="w-full space-y-4 animate-pulse">
      <div className="h-10 bg-muted rounded-md w-full" />
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex space-x-4 py-3 border-b border-border">
          <div className="h-6 bg-muted rounded w-1/4" />
          <div className="h-6 bg-muted rounded w-1/6" />
          <div className="h-6 bg-muted rounded w-1/6" />
          <div className="h-6 bg-muted rounded w-1/5" />
        </div>
      ))}
    </div>
  );
};

export const CardSkeleton: React.FC = () => {
  return (
    <div className="border border-border rounded-xl p-6 bg-card space-y-4 animate-pulse">
      <div className="h-4 bg-muted rounded w-1/3" />
      <div className="h-8 bg-muted rounded w-1/2" />
      <div className="h-3 bg-muted rounded w-2/3" />
    </div>
  );
};

export const ProblemWorkspaceSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-4rem)] w-full animate-pulse p-4 gap-4">
      {/* Left side problem statement */}
      <div className="flex-1 border border-border bg-card rounded-xl p-6 space-y-6">
        <div className="h-8 bg-muted rounded w-1/2" />
        <div className="flex space-x-2">
          <div className="h-5 bg-muted rounded w-16" />
          <div className="h-5 bg-muted rounded w-24" />
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-muted rounded w-full" />
          <div className="h-4 bg-muted rounded w-full" />
          <div className="h-4 bg-muted rounded w-3/4" />
        </div>
        <div className="space-y-2 pt-4">
          <div className="h-6 bg-muted rounded w-1/4" />
          <div className="h-12 bg-muted rounded w-full" />
        </div>
      </div>
      {/* Right side editor */}
      <div className="flex-1 flex flex-col gap-4">
        <div className="h-12 bg-muted rounded-xl w-full" />
        <div className="flex-1 bg-muted/40 rounded-xl" />
        <div className="h-14 bg-muted rounded-xl w-full" />
      </div>
    </div>
  );
};
