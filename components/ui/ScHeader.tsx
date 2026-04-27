import React from "react";
import { ShieldAlert, ChevronLeft } from "lucide-react";
import { cn } from "../../lib/utils";

interface ScHeaderProps {
  showBack?: boolean;
  onBack?: () => void;
  className?: string;
}

export function ScHeader({ showBack, onBack, className }: ScHeaderProps) {
  return (
    <header
      className={cn(
        "bg-[#032B5B] text-white px-5 pt-12 pb-4 flex items-center justify-between z-10 shrink-0",
        className
      )}
    >
      <div className="flex items-center gap-2">
        {showBack && (
          <button
            onClick={onBack}
            className="mr-1 p-1 -ml-1 hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Volver"
          >
            <ChevronLeft size={22} className="stroke-[2.5px]" />
          </button>
        )}
        <div className="w-8 h-10 bg-[#FFB800] rounded-b-full rounded-t-sm flex justify-center items-center relative overflow-hidden">
          <ShieldAlert size={18} className="text-[#032B5B] mb-2" />
          <div className="absolute bottom-0 w-full h-1/3 border-t-2 border-[#032B5B] border-dashed opacity-30" />
        </div>
        <div className="leading-tight">
          <div className="font-semibold text-sm">Simulacion</div>
          <div className="font-bold text-base">UPCH</div>
        </div>
      </div>
    </header>
  );
}
