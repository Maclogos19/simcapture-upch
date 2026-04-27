"use client";

import React from "react";
import { motion } from "framer-motion";
import { Clock, Video } from "lucide-react";
import { cn } from "../../lib/utils";
import { ScCard } from "./ScCard";
import { ScDateTile } from "./ScDateTile";
import { ScBadge } from "./ScBadge";

interface Session {
  id: string;
  title: string;
  date: string;
  time: string;
  month: string;
  day: string;
  type: string;
  status: "Reserva" | "Confirmada" | "Finalizada";
}

interface ScSessionCardProps {
  session: Session;
  onVideoPress?: (session: Session) => void;
  onClick?: () => void;
  className?: string;
}

export function ScSessionCard({
  session,
  onVideoPress,
  onClick,
  className,
}: ScSessionCardProps) {
  return (
    <motion.div whileTap={{ scale: 0.98 }}>
      <ScCard
        className={cn(
          "p-3.5 flex items-center gap-4",
          className
        )}
        onClick={onClick}
      >
        <ScDateTile month={session.month} day={session.day} time={session.time} />

        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-slate-800 text-sm truncate mb-0.5">
            {session.title}
          </h4>
          <div className="flex items-center text-xs text-slate-500 gap-1 opacity-80">
            <Clock size={12} />
            <span>{session.type}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onVideoPress?.(session);
            }}
            className="w-8 h-8 rounded-full bg-[#FFB800] flex items-center justify-center shadow-sm hover:bg-[#e6a600] transition-colors"
            aria-label="Grabar video"
          >
            <Video size={16} className="text-[#032B5B]" />
          </button>
          <ScBadge status={session.status} />
        </div>
      </ScCard>
    </motion.div>
  );
}

export type { Session };
