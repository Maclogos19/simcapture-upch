"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface ReservationDetail {
  id: string;
  title: string;
  date: string;
  start: string;
  end: string;
  environmentId: string | null;
  environmentName: string | null;
  floor: string | null;
  reservationType: string;
  academicSubtype: string | null;
  academicFacultyId: string | null;
  academicCourseId: string | null;
  academicScenarioId: string | null;
  status: "PROGRAMADA" | "CONFIRMADA" | "FINALIZADA" | "CANCELADA" | "PENDIENTE" | "REPROGRAMADA";
  requester: string | null;
  distributionPlan: Array<Record<string, unknown>>;
  simulatedActors: Array<Record<string, unknown>>;
  materialsItems: Array<Record<string, unknown>>;
  simulatorsItems: Array<Record<string, unknown>>;
  verification: Record<string, unknown> | null;
  notes: string | null;
  rescheduledTo: string | null;
  statusComment: string | null;
  createdAt: string;
  updatedAt: string;
}

export function useGetReservationDetail(id: string) {
  return useQuery<ReservationDetail>({
    queryKey: ["reservation", id],
    queryFn: () => api.get(`/api/reservas/${id}`),
    enabled: Boolean(id),
  });
}
