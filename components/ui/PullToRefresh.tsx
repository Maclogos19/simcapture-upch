"use client";

import React, { useRef, useState, useCallback } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { RefreshCw } from "lucide-react";

interface PullToRefreshProps {
  onRefresh: () => void | Promise<void>;
  children: React.ReactNode;
}

const MAX_PULL = 120;
const TRIGGER_THRESHOLD = 80;

export function PullToRefresh({ onRefresh, children }: PullToRefreshProps) {
  const [pullY, setPullY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(0);
  const isPulling = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (containerRef.current && containerRef.current.scrollTop <= 0) {
        startY.current = e.touches[0].clientY;
        isPulling.current = true;
      }
    },
    []
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!isPulling.current || refreshing) return;
      const diff = e.touches[0].clientY - startY.current;
      if (diff > 0 && containerRef.current && containerRef.current.scrollTop <= 0) {
        const damped = Math.min(diff * 0.5, MAX_PULL);
        setPullY(damped);
        if (damped >= TRIGGER_THRESHOLD) {
          e.preventDefault();
        }
      }
    },
    [refreshing]
  );

  const onTouchEnd = useCallback(async () => {
    if (!isPulling.current) return;
    isPulling.current = false;

    if (pullY >= TRIGGER_THRESHOLD) {
      setRefreshing(true);
      setPullY(TRIGGER_THRESHOLD);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
        setPullY(0);
      }
    } else {
      setPullY(0);
    }
  }, [pullY, onRefresh]);

  const onScroll = useCallback(() => {
    if (containerRef.current && containerRef.current.scrollTop > 0) {
      isPulling.current = false;
    }
  }, []);

  const rotation = Math.min((pullY / MAX_PULL) * 360, 360);

  return (
    <div className="relative flex-1 overflow-hidden">
      {/* Pull indicator */}
      <div
        className="absolute left-0 right-0 flex items-center justify-center z-10 pointer-events-none"
        style={{
          top: shouldReduceMotion ? undefined : `${pullY - 50}px`,
          opacity: shouldReduceMotion ? (refreshing ? 1 : 0) : Math.min(pullY / 50, 1),
          transition: shouldReduceMotion
            ? "opacity 0.2s"
            : undefined,
        }}
      >
        <motion.div
          animate={{
            rotate: refreshing ? 360 : rotation,
          }}
          transition={
            refreshing
              ? { repeat: Infinity, duration: 1, ease: "linear" }
              : { duration: 0.1 }
          }
        >
          <RefreshCw size={22} className="text-slate-400" />
        </motion.div>
      </div>

      <div
        ref={containerRef}
        className="h-full overflow-y-auto hide-scrollbar"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onScroll={onScroll}
        style={{
          transform: shouldReduceMotion ? undefined : `translateY(${pullY}px)`,
          transition: !isPulling.current && !refreshing ? "transform 0.25s ease-out" : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
}
