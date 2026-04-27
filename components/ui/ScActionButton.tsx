"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/utils";

interface ScActionButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

export function ScActionButton({
  children,
  onClick,
  className,
  type = "button",
  disabled,
}: ScActionButtonProps) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.97 }}
      className={cn(
        "w-full bg-[#FFB800] hover:bg-[#e6a600] text-[#032B5B] font-bold py-3 px-4 rounded-xl transition-colors text-sm shadow-md flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed",
        className
      )}
    >
      {children}
    </motion.button>
  );
}
