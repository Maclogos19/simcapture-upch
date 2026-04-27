"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface Notification {
  id: string;
  titulo: string;
  mensaje: string;
  leida: boolean;
  createdAt: string;
}

interface NotificationsResponse {
  records: Notification[];
  unreadCount: number;
}

export function useGetNotifications(limit = 5) {
  const { data, isLoading } = useQuery<NotificationsResponse>({
    queryKey: ["notifications", limit],
    queryFn: () => api.get(`/api/notifications?limit=${limit}`),
  });

  return {
    data,
    isLoading,
    unreadCount: data?.unreadCount ?? 0,
  };
}
