"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Video, Calendar, Clock, User } from "lucide-react";
import { cn } from "../../lib/utils";
import { hapticLight } from "../../lib/haptics";

const tabs = [
  { id: "simulacion", label: "Simulacion", icon: Video },
  { id: "reservas", label: "Mis Reservas", icon: Calendar },
  { id: "historial", label: "Historial", icon: Clock },
  { id: "perfil", label: "Perfil", icon: User },
] as const;

type TabId = (typeof tabs)[number]["id"];

interface ScBottomNavProps {
  activeTab?: TabId;
  onTabChange?: (tab: TabId) => void;
  className?: string;
  notificationCount?: number;
}

const tabRoutes: Record<TabId, string> = {
  simulacion: "/",
  reservas: "/reservas",
  historial: "/historial",
  perfil: "/perfil",
};

export function ScBottomNav({
  activeTab = "simulacion",
  onTabChange,
  className,
  notificationCount = 0,
}: ScBottomNavProps) {
  const router = useRouter();

  const handleTabChange = (tab: TabId) => {
    hapticLight();
    onTabChange?.(tab);
    const route = tabRoutes[tab];
    if (route) {
      router.push(route);
    }
  };

  return (
    <nav
      className={cn(
        "absolute bottom-0 w-full bg-white border-t border-slate-200 px-2 pb-6 pt-3 flex justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.03)] z-20",
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        const Icon = tab.icon;
        const showBadge = tab.id === "simulacion" && notificationCount > 0;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleTabChange(tab.id)}
            className={cn(
              "flex flex-col items-center gap-1 min-w-[70px] transition-colors relative",
              isActive ? "text-[#032B5B]" : "text-slate-400 hover:text-slate-600"
            )}
          >
            {isActive && (
              <motion.div
                layoutId="bottom-nav-indicator"
                className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-1 bg-[#032B5B] rounded-full"
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            )}
            <div className="relative">
              <Icon
                size={22}
                className={cn(isActive ? "stroke-[2.5px]" : "stroke-2")}
              />
              {showBadge && (
                <span className="absolute -top-1.5 -right-2.5 bg-red-500 text-white text-[9px] font-bold rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center">
                  {notificationCount > 99 ? "99+" : notificationCount}
                </span>
              )}
            </div>
            <span
              className={cn(
                "text-[10px]",
                isActive ? "font-bold" : "font-medium"
              )}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

export type { TabId };
