"use client";

import { useEffect, useCallback } from "react";
import type { Reservation } from "./useReservations";
import {
  scheduleReminder,
  cancelReminder,
  hasReminder,
  restoreReminders,
  isNotificationSupported,
} from "@/lib/notifications";

const REMINDERS_ENABLED_KEY = "simcapture-reminders-enabled";

function getRemindersEnabled(): boolean {
  if (typeof window === "undefined") {
    return true;
  }

  try {
    const raw = localStorage.getItem(REMINDERS_ENABLED_KEY);
    return raw === null ? true : raw === "true";
  } catch {
    return true;
  }
}

function setRemindersEnabled(enabled: boolean): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(REMINDERS_ENABLED_KEY, String(enabled));
  } catch {
    // ignore
  }
}

export function useReminders(reservations: Reservation[]) {
  useEffect(() => {
    if (!isNotificationSupported()) {
      return;
    }

    if (!getRemindersEnabled()) {
      return;
    }

    if (Notification.permission !== "granted") {
      return;
    }

    // Restore any persisted reminders on mount
    const confirmed = reservations.filter(
      (r) => r.estado === "CONFIRMADA" || r.estado === "PROGRAMADA"
    );

    restoreReminders(
      confirmed.map((r) => ({
        id: r.id,
        titulo: r.titulo,
        fecha: r.fechaInicio,
        horaInicio: r.horaInicio,
      }))
    );

    // Auto-schedule next confirmed session if not already scheduled
    const sorted = [...confirmed].sort(
      (a, b) =>
        new Date(`${a.fechaInicio}T${a.horaInicio}`).getTime() -
        new Date(`${b.fechaInicio}T${b.horaInicio}`).getTime()
    );

    const next = sorted[0];
    if (next && !hasReminder(next.id)) {
      scheduleReminder({
        id: next.id,
        titulo: next.titulo,
        fecha: next.fechaInicio,
        horaInicio: next.horaInicio,
      });
    }
  }, [reservations]);

  const toggleReminders = useCallback((enabled: boolean) => {
    setRemindersEnabled(enabled);

    if (!enabled) {
      // Cancel all existing reminders
      if (typeof window !== "undefined") {
        try {
          const raw = localStorage.getItem("simcapture-reminders");
          if (raw) {
            const reminders = JSON.parse(raw) as Record<string, unknown>;
            Object.keys(reminders).forEach((id) => cancelReminder(id));
          }
        } catch {
          // ignore
        }
      }
    }
  }, []);

  return {
    remindersEnabled: getRemindersEnabled(),
    toggleReminders,
  };
}

export function useCancelReminder(reservationId: string) {
  const doCancel = useCallback(() => {
    cancelReminder(reservationId);
  }, [reservationId]);

  return doCancel;
}
