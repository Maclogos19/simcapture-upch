"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface RecordingDetail {
  id: string;
  reservaId: string;
  iniciadaPorId: string;
  deviceType: string;
  fileUrl: string | null;
  fileSize: number | null;
  durationSeconds: number | null;
  estado: string;
  notasJson: string | null;
  marcadoresJson: string | null;
  fechaInicio: string;
  fechaFin: string | null;
  fechaActualizacion: string;
  reserva?: {
    id: string;
    titulo: string;
    fecha: string;
    horaInicio: string;
    horaFin: string;
    estado: string;
    solicitante?: string | null;
    scenarioId?: string | null;
  } | null;
}

export function useGetRecordingDetail(id: string) {
  return useQuery<RecordingDetail>({
    queryKey: ["recording", id],
    queryFn: () => api.get(`/api/recordings/${id}`),
    enabled: Boolean(id),
  });
}
