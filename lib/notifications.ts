const REMINDERS_STORAGE_KEY = "simcapture-reminders";

export interface ReminderState {
  scheduledAt: number;
  remindAt: number;
}

export interface ReservationReminder {
  id: string;
  titulo: string;
  fecha: string;
  horaInicio: string;
}

export function isNotificationSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!isNotificationSupported()) {
    return false;
  }

  try {
    const permission = await Notification.requestPermission();
    return permission === "granted";
  } catch {
    return false;
  }
}

export function showLocalNotification(
  title: string,
  options?: NotificationOptions
): void {
  if (!isNotificationSupported()) {
    return;
  }

  if (Notification.permission === "granted") {
    // eslint-disable-next-line no-new
    new Notification(title, options);
  }
}

function getReservationTimestamp(reservation: ReservationReminder): number {
  return new Date(`${reservation.fecha}T${reservation.horaInicio}`).getTime();
}

function getRemindersFromStorage(): Record<string, ReminderState> {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = localStorage.getItem(REMINDERS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ReminderState>) : {};
  } catch {
    return {};
  }
}

function saveRemindersToStorage(reminders: Record<string, ReminderState>): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
  } catch {
    // ignore
  }
}

export function scheduleReminder(reservation: ReservationReminder): void {
  if (!isNotificationSupported()) {
    return;
  }

  cancelReminder(reservation.id);

  const reservationTime = getReservationTimestamp(reservation);
  const remindAt = reservationTime - 15 * 60 * 1000;
  const now = Date.now();

  if (remindAt <= now) {
    return;
  }

  const delay = remindAt - now;

  const timeoutId = window.setTimeout(() => {
    showLocalNotification("Recordatorio de Simulacion", {
      body: `Tu simulacion '${reservation.titulo}' comienza en 15 minutos.`,
      icon: "/icon-192x192.png",
      tag: reservation.id,
    });

    const current = getRemindersFromStorage();
    delete current[reservation.id];
    saveRemindersToStorage(current);
  }, delay);

  const reminders = getRemindersFromStorage();
  reminders[reservation.id] = {
    scheduledAt: now,
    remindAt,
  };
  saveRemindersToStorage(reminders);

  // Store timeout id in a way that can be retrieved for cancellation
  // We use a separate key to avoid serializing functions
  try {
    const timeoutKey = `${REMINDERS_STORAGE_KEY}-timeout:${reservation.id}`;
    localStorage.setItem(timeoutKey, String(timeoutId));
  } catch {
    // ignore
  }
}

export function cancelReminder(reservationId: string): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const timeoutKey = `${REMINDERS_STORAGE_KEY}-timeout:${reservationId}`;
    const timeoutIdRaw = localStorage.getItem(timeoutKey);

    if (timeoutIdRaw) {
      const timeoutId = parseInt(timeoutIdRaw, 10);
      if (!Number.isNaN(timeoutId)) {
        window.clearTimeout(timeoutId);
      }
      localStorage.removeItem(timeoutKey);
    }
  } catch {
    // ignore
  }

  const reminders = getRemindersFromStorage();
  delete reminders[reservationId];
  saveRemindersToStorage(reminders);
}

export function getReminderState(reservationId: string): ReminderState | null {
  const reminders = getRemindersFromStorage();
  return reminders[reservationId] ?? null;
}

export function hasReminder(reservationId: string): boolean {
  return getReminderState(reservationId) !== null;
}

export function restoreReminders(
  reservations: ReservationReminder[]
): void {
  if (!isNotificationSupported()) {
    return;
  }

  const reminders = getRemindersFromStorage();

  for (const reservation of reservations) {
    const state = reminders[reservation.id];
    if (!state) {
      continue;
    }

    const reservationTime = getReservationTimestamp(reservation);
    const remindAt = reservationTime - 15 * 60 * 1000;
    const now = Date.now();

    if (remindAt <= now) {
      // Already passed, clean up
      cancelReminder(reservation.id);
      continue;
    }

    // Cancel any existing timeout before re-scheduling to avoid duplicates
    cancelReminder(reservation.id);

    // Re-schedule since timeouts are lost on reload
    const delay = remindAt - now;
    const timeoutId = window.setTimeout(() => {
      showLocalNotification("Recordatorio de Simulacion", {
        body: `Tu simulacion '${reservation.titulo}' comienza en 15 minutos.`,
        icon: "/icon-192x192.png",
        tag: reservation.id,
      });

      const current = getRemindersFromStorage();
      delete current[reservation.id];
      saveRemindersToStorage(current);
    }, delay);

    // Re-create state since cancelReminder deleted it
    const refreshed = getRemindersFromStorage();
    refreshed[reservation.id] = {
      scheduledAt: now,
      remindAt,
    };
    saveRemindersToStorage(refreshed);

    try {
      const timeoutKey = `${REMINDERS_STORAGE_KEY}-timeout:${reservation.id}`;
      localStorage.setItem(timeoutKey, String(timeoutId));
    } catch {
      // ignore
    }
  }
}
