import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../../lib/utils";

interface MarkerToastProps {
  message: string;
  visible: boolean;
  className?: string;
}

export function MarkerToast({ message, visible, className }: MarkerToastProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.25 }}
          className={cn(
            "absolute top-6 left-1/2 -translate-x-1/2 z-50",
            "bg-black/70 text-white px-4 py-2 rounded-full text-sm font-medium",
            "backdrop-blur-sm border border-white/10 shadow-lg",
            className
          )}
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
