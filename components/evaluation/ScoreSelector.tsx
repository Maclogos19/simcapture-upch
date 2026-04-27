"use client";

import React from "react";
import { Check } from "lucide-react";

interface ScoreSelectorProps {
  max: number;
  value: number;
  onChange: (value: number) => void;
}

export function ScoreSelector({ max, value, onChange }: ScoreSelectorProps) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: max }).map((_, i) => {
        const score = i + 1;
        const isSelected = score <= value;
        return (
          <button
            key={score}
            type="button"
            onClick={() => onChange(score)}
            className={`
              w-8 h-8 rounded-lg text-xs font-bold transition-all
              flex items-center justify-center
              ${
                isSelected
                  ? "bg-[#032B5B] text-white shadow-sm"
                  : "bg-slate-100 text-slate-400 hover:bg-slate-200"
              }
            `}
          >
            {isSelected ? <Check size={14} /> : score}
          </button>
        );
      })}
    </div>
  );
}
