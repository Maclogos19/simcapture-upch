import React from "react";
import { cn } from "../../lib/utils";

interface HeroSkeletonProps {
  className?: string;
}

export function HeroSkeleton({ className }: HeroSkeletonProps) {
  return (
    <div
      className={cn(
        "bg-[#032B5B] rounded-2xl p-5 shadow-lg text-white relative overflow-hidden h-64 animate-pulse",
        className
      )}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-8" />
      <div className="space-y-3 relative z-10">
        <div className="h-4 bg-white/20 rounded w-1/3" />
        <div className="h-6 bg-white/20 rounded w-3/4" />
        <div className="h-4 bg-white/20 rounded w-1/2" />
        <div className="h-4 bg-white/20 rounded w-2/3" />
        <div className="h-10 bg-white/20 rounded w-full mt-4" />
      </div>
    </div>
  );
}
