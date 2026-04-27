"use client";

import React, { useState, useEffect } from "react";
import { Bell, X } from "lucide-react";
import { requestNotificationPermission, isNotificationSupported } from "@/lib/notifications";

const PROMPT_DISMISSED_KEY = "simcapture-notif-prompt-dismissed";

function wasPromptDismissed(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return localStorage.getItem(PROMPT_DISMISSED_KEY) === "true";
  } catch {
    return false;
  }
}

function dismissPrompt(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(PROMPT_DISMISSED_KEY, "true");
  } catch {
    // ignore
  }
}

export function NotificationPermissionPrompt(): React.JSX.Element | null {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isNotificationSupported()) {
      return;
    }

    if (Notification.permission === "default" && !wasPromptDismissed()) {
      setVisible(true);
    }
  }, []);

  const handleActivate = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      setVisible(false);
    } else {
      // If denied, still hide to not annoy user
      setVisible(false);
      dismissPrompt();
    }
  };

  const handleDismiss = () => {
    setVisible(false);
    dismissPrompt();
  };

  if (!visible) {
    return null;
  }

  return (
    <div className="bg-[#FFF4D9] border border-[#FFB800]/20 rounded-xl p-4 flex items-start gap-3 shadow-sm mb-4">
      <div className="bg-white rounded-full p-2 shadow-sm shrink-0 mt-0.5">
        <Bell size={18} className="text-[#FFB800]" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800">
          Activa las notificaciones
        </p>
        <p className="text-xs text-slate-600 mt-0.5">
          Activa las notificaciones para recibir recordatorios de tus simulaciones.
        </p>
        <div className="flex items-center gap-2 mt-2.5">
          <button
            onClick={handleActivate}
            className="text-xs font-bold bg-[#032B5B] text-white px-3 py-1.5 rounded-lg hover:bg-[#043a75] transition-colors"
          >
            Activar
          </button>
          <button
            onClick={handleDismiss}
            className="text-xs font-medium text-slate-500 px-3 py-1.5 rounded-lg hover:bg-[#FFB800]/10 transition-colors"
          >
            Mas tarde
          </button>
        </div>
      </div>
      <button
        onClick={handleDismiss}
        className="text-slate-400 hover:text-slate-600 transition-colors shrink-0 mt-0.5"
        aria-label="Cerrar"
      >
        <X size={16} />
      </button>
    </div>
  );
}
