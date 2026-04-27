"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { hapticLight } from "@/lib/haptics";

interface ChecklistItemProps {
  id: string;
  label: string;
  checked: boolean;
  required?: boolean;
  onToggle: (id: string) => void;
}

export function ChecklistItem({ id, label, checked, required, onToggle }: ChecklistItemProps) {
  const handleToggle = () => {
    if (!checked) {
      hapticLight();
    }
    onToggle(id);
  };

  return (
    <motion.button
      type="button"
      onClick={handleToggle}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "w-full flex items-start gap-3 p-3 rounded-xl transition-colors text-left",
        checked ? "bg-[#032B5B]/5" : "bg-white hover:bg-slate-50"
      )}
    >
      <div className="shrink-0 mt-0.5">
        {checked ? (
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 25 }}
            className="w-5 h-5 rounded-md bg-[#032B5B] flex items-center justify-center"
          >
            <Check size={14} className="text-white" strokeWidth={3} />
          </motion.div>
        ) : (
          <div className="w-5 h-5 rounded-md border-2 border-slate-300" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <span
          className={cn(
            "text-sm leading-snug",
            checked ? "text-[#032B5B] font-medium" : "text-slate-700"
          )}
        >
          {label}
        </span>
        {required && (
          <span className="ml-1.5 text-[10px] font-semibold text-amber-600 uppercase tracking-wide">
            Obligatorio
          </span>
        )}
      </div>
    </motion.button>
  );
}
