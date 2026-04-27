"use client";

import React from "react";
import { cn } from "../../lib/utils";

const weekDays = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function getLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

interface ScWeekCalendarProps {
  selectedDate?: string | null;
  onSelectDate: (date: string) => void;
  highlightedDates?: string[];
  className?: string;
}

export function ScWeekCalendar({
  selectedDate,
  onSelectDate,
  highlightedDates = [],
  className,
}: ScWeekCalendarProps) {
  const today = getLocalDateString(new Date());

  const days = React.useMemo(() => {
    const result: Date[] = [];
    const now = new Date();
    for (let i = -3; i <= 3; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      result.push(d);
    }
    return result;
  }, []);

  return (
    <div className={cn("overflow-x-auto hide-scrollbar", className)}>
      <div className="flex gap-2 px-1 py-2 min-w-full">
        {days.map((date) => {
          const dateStr = getLocalDateString(date);
          const isSelected = selectedDate === dateStr;
          const isToday = dateStr === today;
          const hasReservation = highlightedDates.includes(dateStr);
          const dayName = weekDays[date.getDay()];
          const dayNumber = String(date.getDate()).padStart(2, "0");

          return (
            <button
              key={dateStr}
              onClick={() => onSelectDate(dateStr)}
              className={cn(
                "flex flex-col items-center justify-center min-w-[48px] h-16 rounded-xl transition-colors gap-0.5",
                isSelected
                  ? "bg-[#032B5B] text-white"
                  : "bg-transparent text-slate-500 hover:bg-slate-100"
              )}
            >
              <span className="text-[10px] font-medium uppercase">{dayName}</span>
              <span className="text-sm font-bold">{dayNumber}</span>
              <div className="h-1 flex items-center justify-center">
                {isToday ? (
                  <span className="block w-1.5 h-1.5 rounded-full bg-[#FFB800]" />
                ) : hasReservation ? (
                  <span className="block w-1 h-1 rounded-full bg-[#032B5B]" />
                ) : (
                  <span className="block w-1 h-1 rounded-full bg-transparent" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
