import React from "react";
import { cn } from "../../lib/utils";

interface SessionSkeletonProps {
  className?: string;
}

export function SessionSkeleton({ className }: SessionSkeletonProps) {
  return (
    <div
      className={cn(
        "bg-white rounded-2xl shadow-sm border border-slate-100 p-3.5 flex items-center gap-4 h-20 animate-pulse",
        className
      )}
    >
      <div className="w-14 h-14 rounded-lg bg-slate-200 shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3.5 bg-slate-200 rounded w-3/4" />
        <div className="h-3 bg-slate-200 rounded w-1/2" />
      </div>
      <div className="flex flex-col items-end gap-2 shrink-0">
        <div className="w-8 h-8 rounded-full bg-slate-200" />
        <div className="h-3 w-12 bg-slate-200 rounded" />
      </div>
    </div>
  );
}
