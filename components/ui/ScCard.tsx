"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/utils";

interface ScCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function ScCard({ children, className, onClick }: ScCardProps) {
  return (
    <motion.div
      onClick={onClick}
      whileHover={onClick ? { y: -2 } : undefined}
      transition={{ duration: 0.15 }}
      className={cn(
        "bg-white rounded-2xl shadow-sm border border-slate-100",
        onClick && "cursor-pointer hover:bg-slate-50 transition-colors",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
