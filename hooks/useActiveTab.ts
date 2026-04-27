"use client";

import { usePathname } from "next/navigation";
import type { TabId } from "../components/ui/ScBottomNav";

const tabMap: Record<string, TabId> = {
  "/": "simulacion",
  "/reservas": "reservas",
  "/reservas/": "reservas",
  "/historial": "historial",
  "/perfil": "perfil",
};

export function useActiveTab(): TabId {
  const pathname = usePathname();

  if (tabMap[pathname]) {
    return tabMap[pathname];
  }

  if (pathname.startsWith("/reservas/")) {
    return "reservas";
  }

  return "simulacion";
}

export type { TabId };
