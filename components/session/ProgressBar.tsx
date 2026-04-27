import React from "react";
import { cn } from "@/lib/utils";

interface ProgressBarProps {
  progress: number;
  className?: string;
}

export function ProgressBar({ progress, className }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, progress));

  return (
    <div className={cn("w-full", className)}>
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-xs font-medium text-slate-500">Progreso</span>
        <span className="text-xs font-bold text-[#032B5B]">{Math.round(clamped)}%</span>
      </div>
      <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${clamped}%`,
            backgroundColor: clamped === 100 ? "#FFB800" : "#032B5B",
          }}
        />
      </div>
    </div>
  );
}
