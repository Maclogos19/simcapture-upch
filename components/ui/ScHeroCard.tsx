import React from "react";
import { Calendar, MapPin } from "lucide-react";
import { cn } from "../../lib/utils";
import { ScActionButton } from "./ScActionButton";

interface ScHeroCardProps {
  title: string;
  subtitle?: string;
  datetime?: string;
  location?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function ScHeroCard({
  title,
  subtitle = "Proxima Sesion",
  datetime,
  location,
  actionLabel = "Iniciar Grabacion con Camara",
  onAction,
  className,
}: ScHeroCardProps) {
  return (
    <div
      className={cn(
        "bg-[#032B5B] rounded-2xl p-5 shadow-lg text-white relative overflow-hidden",
        className
      )}
    >
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-8" />

      <h2 className="text-sm font-medium text-slate-300 mb-1 relative z-10">
        {subtitle}
      </h2>
      <h3 className="text-xl font-bold mb-4 leading-tight relative z-10">
        {title}
      </h3>

      <div className="space-y-2 mb-5 relative z-10">
        {datetime && (
          <div className="flex items-center gap-2 text-sm text-slate-200">
            <Calendar size={16} className="shrink-0" />
            <span>{datetime}</span>
          </div>
        )}
        {location && (
          <div className="flex items-center gap-2 text-sm text-slate-200">
            <MapPin size={16} className="shrink-0" />
            <span>{location}</span>
          </div>
        )}
      </div>

      <ScActionButton onClick={onAction} className="relative z-10">
        {actionLabel}
      </ScActionButton>
    </div>
  );
}
