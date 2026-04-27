import React from "react";
import { cn } from "@/lib/utils";

export type ReservationStatus = "PROGRAMADA" | "CONFIRMADA" | "FINALIZADA" | "CANCELADA" | "PENDIENTE" | "REPROGRAMADA";

const statusStyles: Record<ReservationStatus, string> = {
  PROGRAMADA: "bg-amber-50 text-amber-600 border-amber-200",
  CONFIRMADA: "bg-blue-50 text-blue-600 border-blue-200",
  FINALIZADA: "bg-emerald-50 text-emerald-600 border-emerald-200",
  CANCELADA: "bg-red-50 text-red-600 border-red-200",
  PENDIENTE: "bg-slate-100 text-slate-500 border-slate-200",
  REPROGRAMADA: "bg-purple-50 text-purple-600 border-purple-200",
};

interface SessionStatusBadgeProps {
  status: ReservationStatus;
  className?: string;
}

export function SessionStatusBadge({ status, className }: SessionStatusBadgeProps) {
  return (
    <span
      className={cn(
        "text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border",
        statusStyles[status] ?? statusStyles["PENDIENTE"],
        className
      )}
    >
      {status}
    </span>
  );
}
