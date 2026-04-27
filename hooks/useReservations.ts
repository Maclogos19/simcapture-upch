"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface Reservation {
  id: string;
  titulo: string;
  fechaInicio: string;
  horaInicio: string;
  tipo: string;
  estado: "PROGRAMADA" | "CONFIRMADA" | "FINALIZADA" | "CANCELADA";
  ubicacion?: string;
}

export interface PaginatedResponse<T> {
  records: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
  };
}

export function useGetMyReservations(filters?: { estado?: string }) {
  const queryKey = ["reservations", filters];

  const { data, isLoading, error, refetch } = useQuery<PaginatedResponse<Reservation>>({
    queryKey,
    queryFn: () => {
      const params = new URLSearchParams();
      params.set("mine", "true");
      params.set("estado", filters?.estado || "PROGRAMADA,CONFIRMADA");
      return api.get(`/api/reservas?${params.toString()}`);
    },
  });

  return { data, isLoading, error, refetch };
}
