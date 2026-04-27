import React from "react";
import { cn } from "../../lib/utils";

interface ScDateTileProps {
  month: string;
  day: string;
  time: string;
  className?: string;
}

export function ScDateTile({ month, day, time, className }: ScDateTileProps) {
  return (
    <div
      className={cn(
        "bg-[#D32F2F] text-white rounded-lg flex flex-col items-center justify-center w-14 h-14 shrink-0 shadow-sm relative overflow-hidden",
        className
      )}
    >
      <div className="bg-[#b71c1c] w-full text-center text-[10px] font-bold py-0.5 uppercase tracking-wider h-1/3 flex items-center justify-center">
        {month}
      </div>
      <div className="font-bold text-lg leading-none mt-0.5">{day}</div>
      <div className="text-[9px] font-medium mt-0.5 opacity-90">{time}</div>
    </div>
  );
}
