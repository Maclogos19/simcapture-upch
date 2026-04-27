"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface RubricCriterion {
  id: string;
  nombre: string;
  peso: number;
  puntajeMaximo: number;
  descripcion?: string;
  puntaje?: number;
  comentario?: string;
}

export interface Evaluation {
  id: string;
  reservaId: string;
  evaluadorId: string;
  rubrica: RubricCriterion[];
  puntajeTotal: number | null;
  puntajeMaximo: number | null;
  comentarioGeneral: string | null;
  estado: "BORRADOR" | "COMPLETADA";
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface CreateEvaluationInput {
  reservaId: string;
  rubrica: Array<{
    nombre: string;
    peso: number;
    puntajeMaximo: number;
    descripcion?: string;
  }>;
}

export interface UpdateEvaluationInput {
  rubrica?: RubricCriterion[];
  puntajeTotal?: number;
  comentarioGeneral?: string;
  estado?: "BORRADOR" | "COMPLETADA";
}

export function useGetEvaluation(reservaId: string) {
  return useQuery<Evaluation>({
    queryKey: ["evaluation", reservaId],
    queryFn: () => api.get(`/api/evaluations?reservaId=${reservaId}&limit=1&page=1`).then((res: unknown) => (res as { records: Evaluation[] }).records[0]),
    enabled: Boolean(reservaId),
    retry: false,
  });
}

export function useCreateEvaluation() {
  const queryClient = useQueryClient();

  return useMutation<Evaluation, Error, CreateEvaluationInput>({
    mutationFn: (body) => api.post("/api/evaluations", body),
    onSuccess: (data) => {
      queryClient.setQueryData(["evaluation", data.reservaId], data);
    },
  });
}

export function useUpdateEvaluation(id: string) {
  const queryClient = useQueryClient();

  return useMutation<Evaluation, Error, UpdateEvaluationInput>({
    mutationFn: (body) => api.patch(`/api/evaluations/${id}`, body),
    onSuccess: (data) => {
      queryClient.setQueryData(["evaluation", data.reservaId], data);
    },
  });
}
