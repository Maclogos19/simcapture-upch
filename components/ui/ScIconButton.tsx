import React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/utils";

interface ScIconButtonProps {
  icon: LucideIcon;
  size?: number;
  onPress?: () => void;
  variant?: "default" | "amber" | "outline";
  className?: string;
  ariaLabel?: string;
}

const variantStyles = {
  default: "bg-slate-100 text-slate-600 hover:bg-slate-200",
  amber: "bg-[#FFB800] text-[#032B5B] hover:bg-[#e6a600]",
  outline: "bg-transparent border border-slate-200 text-slate-500 hover:bg-slate-50",
};

export function ScIconButton({
  icon: Icon,
  size = 16,
  onPress,
  variant = "default",
  className,
  ariaLabel,
}: ScIconButtonProps) {
  return (
    <button
      onClick={onPress}
      aria-label={ariaLabel}
      className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors",
        variantStyles[variant],
        className
      )}
    >
      <Icon size={size} />
    </button>
  );
}
