import React from "react";
import { Calendar, type LucideIcon } from "lucide-react";

interface ScEmptyStateProps {
  icon?: LucideIcon;
  title?: string;
  description?: string;
}

export function ScEmptyState({
  icon: Icon = Calendar,
  title = "No tienes simulaciones programadas",
  description = "Las simulaciones asignadas aparecerán aquí.",
}: ScEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <Icon size={40} className="text-slate-300 mb-3" />
      <h3 className="text-sm font-semibold text-slate-500">
        {title}
      </h3>
      <p className="text-xs text-slate-400 mt-1">
        {description}
      </p>
    </div>
  );
}
