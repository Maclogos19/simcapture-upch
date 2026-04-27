import React from "react";
import { cn } from "@/lib/utils";

type BadgeStatus = "Reserva" | "Confirmada" | "Finalizada";

const statusStyles: Record<BadgeStatus, string> = {
  Reserva: "bg-slate-100 text-slate-500 border-slate-200",
  Confirmada: "bg-emerald-50 text-emerald-600 border-emerald-200",
  Finalizada: "bg-slate-100 text-slate-400 border-slate-200",
};

interface ScBadgeProps {
  status: BadgeStatus;
  className?: string;
}

export function ScBadge({ status, className }: ScBadgeProps) {
  return (
    <span
      className={cn(
        "text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border",
        statusStyles[status] ?? statusStyles["Reserva"],
        className
      )}
    >
      {status}
    </span>
  );
}

export type { BadgeStatus };
