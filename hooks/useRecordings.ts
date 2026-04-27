"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface Recording {
  id: string;
  reservaId: string;
  iniciadaPorId: string;
  deviceType: string;
  fileUrl: string | null;
  fileSize: number | null;
  durationSeconds: number | null;
  estado: string;
  fechaInicio: string;
  fechaFin: string | null;
  reserva?: {
    id: string;
    titulo: string;
    fecha: string;
    horaInicio: string;
    estado: string;
  } | null;
}

interface RecordingsResponse {
  records: Recording[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
  };
}

export function useGetMyRecordings(filters?: { estado?: string; reservaId?: string }) {
  const queryKey = ["recordings", filters];

  const { data, isLoading, error, refetch } = useQuery<RecordingsResponse>({
    queryKey,
    queryFn: () => {
      const params = new URLSearchParams();
      params.set("estado", filters?.estado || "FINALIZADA");
      if (filters?.reservaId) params.set("reservaId", filters.reservaId);
      return api.get(`/api/recordings?${params.toString()}`);
    },
  });

  return { data, isLoading, error, refetch };
}
