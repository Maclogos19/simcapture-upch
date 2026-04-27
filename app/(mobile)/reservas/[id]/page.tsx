"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  MapPin,
  GraduationCap,
  User,
  BookOpen,
  CheckCircle2,
  Circle,
  ArrowRight,
  AlertCircle,
  RotateCcw,
  FileText,
} from "lucide-react";

import { PageTransition } from "@/components/ui/PageTransition";
import { ScCard } from "@/components/ui/ScCard";
import { ScActionButton } from "@/components/ui/ScActionButton";
import { SessionStatusBadge } from "@/components/session/SessionStatusBadge";
import { SessionInfoCard } from "@/components/session/SessionInfoCard";
import { ResourceList } from "@/components/session/ResourceList";
import { useGetReservationDetail } from "@/hooks/useReservationDetail";

function formatDate(dateStr: string) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return date.toLocaleDateString("es-PE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-slate-200 rounded-xl ${className}`} />
  );
}

export default function ReservationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === "string" ? params.id : "";

  const { data, isLoading, error, refetch } = useGetReservationDetail(id);

  if (isLoading) {
    return (
      <PageTransition>
        <div className="flex flex-col gap-4 p-4">
          <SkeletonBlock className="h-8 w-3/4" />
          <SkeletonBlock className="h-6 w-1/3" />
          <SkeletonBlock className="h-4 w-1/2" />
          <div className="mt-4 flex flex-col gap-4">
            <SkeletonBlock className="h-32 w-full" />
            <SkeletonBlock className="h-24 w-full" />
            <SkeletonBlock className="h-40 w-full" />
          </div>
        </div>
      </PageTransition>
    );
  }

  if (error || !data) {
    return (
      <PageTransition>
        <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
          <AlertCircle size={48} className="text-red-400" />
          <h2 className="text-lg font-semibold text-slate-700">
            No se pudo cargar el detalle
          </h2>
          <p className="text-sm text-slate-500">
            {error instanceof Error ? error.message : "Ocurrio un error inesperado"}
          </p>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-2 text-sm font-medium text-[#032B5B] hover:underline"
          >
            <RotateCcw size={16} />
            Reintentar
          </button>
        </div>
      </PageTransition>
    );
  }

  const status = data.status;

  const infoRows = [
    {
      icon: MapPin,
      label: "Ubicacion",
      value: data.environmentName
        ? `${data.environmentName}${data.floor ? `, Piso ${data.floor}` : ""}`
        : "No especificada",
    },
    {
      icon: GraduationCap,
      label: "Tipo de reserva",
      value: data.reservationType.replace(/_/g, " "),
    },
    {
      icon: User,
      label: "Solicitante",
      value: data.requester || "No especificado",
    },
  ];

  let actionButton: React.ReactNode = null;
  if (status === "CONFIRMADA") {
    actionButton = (
      <ScActionButton
        onClick={() => router.push(`/sesion/${id}/checklist`)}
        className="bg-[#FFB800] hover:bg-[#e6a600] text-[#032B5B]"
      >
        Iniciar Sesion
        <ArrowRight size={18} />
      </ScActionButton>
    );
  } else if (status === "PROGRAMADA") {
    actionButton = (
      <ScActionButton
        onClick={() => router.push(`/sesion/${id}/checklist`)}
        className="bg-transparent border-2 border-[#032B5B] text-[#032B5B] hover:bg-slate-50 shadow-none"
      >
        Verificar Preparacion
      </ScActionButton>
    );
  } else if (status === "FINALIZADA") {
    actionButton = (
      <ScActionButton
        onClick={() => router.push(`/sesion/${id}/grabacion`)}
        className="bg-transparent border-2 border-[#032B5B] text-[#032B5B] hover:bg-slate-50 shadow-none"
      >
        Ver Grabacion
      </ScActionButton>
    );
  }

  return (
    <PageTransition>
      <div className="flex flex-col gap-4 p-4 pb-32">
        {/* Hero */}
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-[#032B5B] leading-tight">
            {data.title}
          </h1>
          <div className="flex items-center gap-2 flex-wrap">
            <SessionStatusBadge status={status} />
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
            <Calendar size={16} />
            <span>{formatDate(data.date)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Clock size={16} />
            <span>
              {data.start} - {data.end}
            </span>
          </div>
        </div>

        {/* Info Card */}
        <SessionInfoCard rows={infoRows} />

        {/* Guia asignada */}
        {data.academicScenarioId && (
          <ScCard
            className="p-4 cursor-pointer hover:bg-slate-50 transition-colors"
            onClick={() => router.push(`/guias/${data.academicScenarioId}`)}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#032B5B]/10 flex items-center justify-center">
                <BookOpen size={20} className="text-[#032B5B]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-500">Guia asignada</p>
                <p className="text-sm font-semibold text-[#032B5B] truncate">
                  Escenario {data.academicScenarioId.slice(0, 8)}
                </p>
              </div>
              <ArrowRight size={18} className="text-slate-400" />
            </div>
          </ScCard>
        )}

        {/* Recursos */}
        <ResourceList
          materials={data.materialsItems as Array<{ name: string; quantity?: string | number }>}
          simulators={data.simulatorsItems as Array<{ name: string; quantity?: string | number }>}
          actors={data.simulatedActors}
        />

        {/* Verificacion */}
        {data.verification && (
          <ScCard className="p-4">
            <h3 className="text-sm font-bold text-[#032B5B] mb-3 uppercase tracking-wide">
              Verificacion
            </h3>
            {Boolean(data.verification.responsible) && (
              <p className="text-xs text-slate-500 mb-2">
                Responsable: {String(data.verification.responsible)}
              </p>
            )}
            {Array.isArray(data.verification.checklist) && (
              <ul className="space-y-2">
                {data.verification.checklist.map((item: Record<string, unknown>, idx: number) => (
                  <li key={idx} className="flex items-start gap-2">
                    {item.checked ? (
                      <CheckCircle2 size={18} className="text-emerald-500 mt-0.5 shrink-0" />
                    ) : (
                      <Circle size={18} className="text-slate-300 mt-0.5 shrink-0" />
                    )}
                    <span
                      className={`text-sm ${item.checked ? "text-slate-700" : "text-slate-400"}`}
                    >
                      {String(item.label ?? item.text ?? "Item")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </ScCard>
        )}

        {/* Notas */}
        {data.notes && (
          <ScCard className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <FileText size={16} className="text-slate-400" />
              <h3 className="text-sm font-bold text-[#032B5B] uppercase tracking-wide">
                Notas
              </h3>
            </div>
            <p className="text-sm text-slate-600 whitespace-pre-line">{data.notes}</p>
          </ScCard>
        )}

        {/* Boton de accion sticky */}
        {actionButton && (
          <div className="sticky bottom-24 z-10 bg-[#f8fafc] -mx-4 px-4 py-3 border-t border-slate-100">
            {actionButton}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
