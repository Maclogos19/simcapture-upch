"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, Save, CheckCircle } from "lucide-react";
import { PageTransition } from "@/components/ui/PageTransition";
import { ScCard } from "@/components/ui/ScCard";
import { ScBadge, type BadgeStatus } from "@/components/ui/ScBadge";
import { RubricCriteria } from "@/components/evaluation/RubricCriteria";
import { EvaluationSummary } from "@/components/evaluation/EvaluationSummary";
import { useGetReservationDetail } from "@/hooks/useReservationDetail";
import {
  useGetEvaluation,
  useCreateEvaluation,
  useUpdateEvaluation,
  type RubricCriterion,
} from "@/hooks/useEvaluation";

const defaultRubric: Omit<RubricCriterion, "puntaje" | "comentario">[] = [
  { id: "rcp", nombre: "Tecnica de RCP", peso: 1, puntajeMaximo: 10, descripcion: "Calidad de compresiones y ventilaciones" },
  { id: "comunicacion", nombre: "Comunicacion", peso: 1, puntajeMaximo: 10, descripcion: "Claridad al reportar y pedir ayuda" },
  { id: "decisiones", nombre: "Toma de decisiones", peso: 1, puntajeMaximo: 10, descripcion: "Priorizacion y secuencia de acciones" },
  { id: "trabajo_equipo", nombre: "Trabajo en equipo", peso: 1, puntajeMaximo: 10, descripcion: "Delegacion y coordinacion" },
  { id: "seguridad", nombre: "Seguridad del paciente", peso: 1, puntajeMaximo: 10, descripcion: "Verificacion de identidad y alergias" },
];

function formatDateTime(fecha: string, hora: string) {
  const d = new Date(`${fecha}T${hora}`);
  return d.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function EvaluacionPage() {
  const params = useParams();
  const router = useRouter();
  const reservaId = String(params.id ?? "");

  const { data: reserva, isLoading: loadingReserva } = useGetReservationDetail(reservaId);
  const { data: evaluation, isLoading: loadingEval } = useGetEvaluation(reservaId);
  const createEvaluation = useCreateEvaluation();
  const updateEvaluation = useUpdateEvaluation(evaluation?.id ?? "");

  const [scores, setScores] = React.useState<Record<string, number>>({});
  const [comments, setComments] = React.useState<Record<string, string>>({});
  const [comentarioGeneral, setComentarioGeneral] = React.useState("");
  const [isReadonly, setIsReadonly] = React.useState(false);

  React.useEffect(() => {
    if (evaluation) {
      const s: Record<string, number> = {};
      const c: Record<string, string> = {};
      evaluation.rubrica.forEach((r) => {
        s[r.id] = r.puntaje ?? 0;
        c[r.id] = r.comentario ?? "";
      });
      setScores(s);
      setComments(c);
      setComentarioGeneral(evaluation.comentarioGeneral ?? "");
      setIsReadonly(evaluation.estado === "COMPLETADA");
    }
  }, [evaluation]);

  const rubrica = evaluation?.rubrica ?? defaultRubric.map((r) => ({ ...r, puntaje: 0, comentario: "" }));

  const puntajeTotal = rubrica.reduce((sum, r) => sum + (scores[r.id] ?? 0), 0);
  const puntajeMaximo = rubrica.reduce((sum, r) => sum + r.puntajeMaximo, 0);

  const handleSaveDraft = async () => {
    const payload = {
      rubrica: rubrica.map((r) => ({
        ...r,
        puntaje: scores[r.id] ?? 0,
        comentario: comments[r.id] ?? "",
      })),
      puntajeTotal,
      comentarioGeneral,
      estado: "BORRADOR" as const,
    };

    if (evaluation) {
      await updateEvaluation.mutateAsync(payload);
    } else {
      await createEvaluation.mutateAsync({
        reservaId,
        rubrica: defaultRubric,
      });
    }
  };

  const handleFinalize = async () => {
    const payload = {
      rubrica: rubrica.map((r) => ({
        ...r,
        puntaje: scores[r.id] ?? 0,
        comentario: comments[r.id] ?? "",
      })),
      puntajeTotal,
      comentarioGeneral,
      estado: "COMPLETADA" as const,
    };

    if (evaluation) {
      await updateEvaluation.mutateAsync(payload);
      setIsReadonly(true);
    }
  };

  if (loadingReserva || loadingEval) {
    return (
      <PageTransition>
        <div className="px-5 pt-6 pb-4 space-y-4">
          <div className="animate-pulse space-y-3">
            <div className="h-6 bg-slate-200 rounded w-1/2" />
            <div className="h-32 bg-slate-200 rounded-2xl" />
            <div className="h-24 bg-slate-200 rounded-2xl" />
            <div className="h-24 bg-slate-200 rounded-2xl" />
          </div>
        </div>
      </PageTransition>
    );
  }

  if (!reserva) {
    return (
      <PageTransition>
        <div className="px-5 pt-6 pb-4 text-center">
          <p className="text-sm text-slate-500">Reserva no encontrada.</p>
          <button
            onClick={() => router.push("/reservas")}
            className="mt-3 text-sm font-semibold text-[#032B5B]"
          >
            Volver a reservas
          </button>
        </div>
      </PageTransition>
    );
  }

  const r = reserva as unknown as Record<string, unknown>;

  return (
    <PageTransition>
      <div className="px-5 pt-6 pb-32 space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2 -ml-2 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <ChevronLeft size={22} className="text-slate-600" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-slate-800">Evaluacion de Sesion</h1>
            <p className="text-xs text-slate-500">{String(r.titulo ?? "Sin titulo")}</p>
          </div>
        </div>

        {/* Info Card */}
        <ScCard className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Fecha y hora</span>
            <span className="text-xs font-medium text-slate-700">
              {formatDateTime(String(r.fecha ?? ""), String(r.horaInicio ?? ""))}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Estado</span>
            <ScBadge status={String(r.estado ?? "PROGRAMADA") as BadgeStatus} />
          </div>
        </ScCard>

        {/* Summary */}
        <EvaluationSummary
          puntajeTotal={puntajeTotal}
          puntajeMaximo={puntajeMaximo}
          comentarioGeneral={comentarioGeneral}
          onComentarioChange={isReadonly ? () => {} : setComentarioGeneral}
          readonly={isReadonly}
        />

        {/* Rubrica */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
            Rubrica de evaluacion
          </h2>
          {rubrica.map((criterio) => (
            <RubricCriteria
              key={criterio.id}
              criteria={criterio}
              score={scores[criterio.id] ?? 0}
              onScoreChange={
                isReadonly
                  ? () => {}
                  : (score) => setScores((prev) => ({ ...prev, [criterio.id]: score }))
              }
              comment={comments[criterio.id] ?? ""}
              onCommentChange={
                isReadonly
                  ? () => {}
                  : (comment) => setComments((prev) => ({ ...prev, [criterio.id]: comment }))
              }
            />
          ))}
        </div>

        {/* Actions */}
        {!isReadonly && (
          <div className="fixed bottom-24 left-0 right-0 px-5 z-30">
            <div className="max-w-md mx-auto space-y-2">
              <button
                onClick={handleSaveDraft}
                disabled={createEvaluation.isPending || updateEvaluation.isPending}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors disabled:opacity-60"
              >
                <Save size={16} />
                {createEvaluation.isPending || updateEvaluation.isPending
                  ? "Guardando..."
                  : "Guardar borrador"}
              </button>
              <button
                onClick={handleFinalize}
                disabled={createEvaluation.isPending || updateEvaluation.isPending}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#FFB800] text-[#032B5B] font-bold text-sm hover:bg-[#e6a600] transition-colors disabled:opacity-60 shadow-md"
              >
                <CheckCircle size={16} />
                Finalizar evaluacion
              </button>
            </div>
          </div>
        )}

        {isReadonly && (
          <div className="text-center py-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
              <CheckCircle size={14} />
              Evaluacion completada
            </span>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
