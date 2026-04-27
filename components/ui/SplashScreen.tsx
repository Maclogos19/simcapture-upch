"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ShieldAlert } from "lucide-react";

export function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] bg-[#032B5B] flex flex-col items-center justify-center"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.4 }}
        >
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5, ease: "easeOut" }}
            className="flex flex-col items-center gap-4"
          >
            <div className="w-16 h-20 bg-[#FFB800] rounded-b-full rounded-t-sm flex justify-center items-center relative overflow-hidden">
              <ShieldAlert size={32} className="text-[#032B5B] mb-3" />
              <div className="absolute bottom-0 w-full h-1/3 border-t-2 border-[#032B5B] border-dashed opacity-30" />
            </div>
            <div className="text-center">
              <h1 className="text-white font-bold text-xl tracking-tight">
                SimCapture
              </h1>
              <p className="text-slate-300 text-sm font-medium">UPCH</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
