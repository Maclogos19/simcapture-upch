import React from "react";
import type { LucideIcon } from "lucide-react";
import { ScCard } from "@/components/ui/ScCard";
import { cn } from "@/lib/utils";

interface InfoRow {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
}

interface SessionInfoCardProps {
  rows: InfoRow[];
  className?: string;
}

export function SessionInfoCard({ rows, className }: SessionInfoCardProps) {
  return (
    <ScCard className={cn("p-4", className)}>
      <div className="flex flex-col gap-3">
        {rows.map((row, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className="mt-0.5 text-slate-400">
              <row.icon size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-slate-500">{row.label}</p>
              <p className="text-sm font-medium text-slate-800 truncate">{row.value}</p>
            </div>
          </div>
        ))}
      </div>
    </ScCard>
  );
}
