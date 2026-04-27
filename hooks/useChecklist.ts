"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import {
  isOnline,
  subscribeToNetwork,
  saveOfflineData,
  getOfflineData,
  clearOfflineData,
} from "@/lib/offline";

export interface ChecklistItem {
  id: string;
  label: string;
  category: string;
  required: boolean;
  checked: boolean;
}

export interface Checklist {
  id: string;
  reservaId: string;
  completadoPorId: string | null;
  items: ChecklistItem[];
  todosListos: boolean;
  comentarios: string | null;
  fechaCompletado: string | null;
  fechaActualizacion: string;
}

export interface CreateChecklistInput {
  reservaId: string;
  items: Omit<ChecklistItem, "checked">[];
}

export interface UpdateChecklistInput {
  items?: ChecklistItem[];
  todosListos?: boolean;
  comentarios?: string;
}

const OFFLINE_KEY = (reservaId: string) => `checklist-${reservaId}`;

export function useGetChecklist(reservaId: string) {
  const queryClient = useQueryClient();
  const [isOfflineMode, setIsOfflineMode] = useState(!isOnline());

  useEffect(() => {
    const unsubscribe = subscribeToNetwork((online) => {
      setIsOfflineMode(!online);
    });
    return unsubscribe;
  }, []);

  return useQuery<Checklist>({
    queryKey: ["checklist", reservaId],
    queryFn: () => api.get(`/api/checklists/${reservaId}`),
    enabled: Boolean(reservaId),
    retry: false,
    initialData: () => {
      if (isOfflineMode) {
        const cached = getOfflineData<Checklist>(OFFLINE_KEY(reservaId));
        if (cached) return cached;
      }
      return undefined;
    },
    select: (data) => {
      if (!isOfflineMode && data) {
        saveOfflineData(OFFLINE_KEY(reservaId), data);
      }
      return data;
    },
  });
}

export function useCreateChecklist() {
  const queryClient = useQueryClient();

  return useMutation<Checklist, Error, CreateChecklistInput>({
    mutationFn: (body) => api.post("/api/checklists", body),
    onSuccess: (data) => {
      queryClient.setQueryData(["checklist", data.reservaId], data);
      saveOfflineData(OFFLINE_KEY(data.reservaId), data);
    },
  });
}

export function useUpdateChecklist(id: string) {
  const queryClient = useQueryClient();

  return useMutation<Checklist, Error, UpdateChecklistInput>({
    mutationFn: (body) => api.patch(`/api/checklists/${id}`, body),
    onSuccess: (data) => {
      queryClient.setQueryData(["checklist", data.reservaId], data);
      saveOfflineData(OFFLINE_KEY(data.reservaId), data);
    },
  });
}

export function useOfflineChecklistSync(reservaId: string) {
  const queryClient = useQueryClient();
  const [pendingSync, setPendingSync] = useState(false);
  const syncInProgress = useRef(false);

  useEffect(() => {
    const unsubscribe = subscribeToNetwork(async (online) => {
      if (!online || syncInProgress.current) return;

      const cached = getOfflineData<Checklist>(OFFLINE_KEY(reservaId));
      if (!cached || !cached.items) return;

      try {
        syncInProgress.current = true;
        setPendingSync(true);
        await api.patch(`/api/checklists/${reservaId}`, {
          items: cached.items,
          todosListos: cached.todosListos,
          comentarios: cached.comentarios,
        });
        clearOfflineData(OFFLINE_KEY(reservaId));
        queryClient.invalidateQueries({ queryKey: ["checklist", reservaId] });
      } catch {
        // Keep data in localStorage for next sync attempt
      } finally {
        syncInProgress.current = false;
        setPendingSync(false);
      }
    });

    return unsubscribe;
  }, [reservaId, queryClient]);

  return { pendingSync };
}
