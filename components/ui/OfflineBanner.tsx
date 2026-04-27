"use client";

import { useEffect, useState } from "react";

interface OfflineBannerProps {
  className?: string;
}

export function OfflineBanner({ className }: OfflineBannerProps) {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    setIsOffline(!navigator.onLine);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <div
      className={`
        transition-all duration-500 ease-in-out overflow-hidden
        ${isOffline ? "max-h-12 opacity-100" : "max-h-0 opacity-0"}
        ${className || ""}
      `}
    >
      <div className="bg-[#FFB800] text-[#032B5B] text-xs font-semibold text-center py-2 px-4">
        Sin conexion. Los cambios se guardaran localmente.
      </div>
    </div>
  );
}
