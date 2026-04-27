"use client";

import React from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Clock, Play, ClipboardCheck, RefreshCw } from "lucide-react";
import { PageTransition } from "@/components/ui/PageTransition";
import { SessionSkeleton } from "@/components/ui/SessionSkeleton";
import { ScSessionCard, type Session } from "@/components/ui/ScSessionCard";
import { ScEmptyState } from "@/components/ui/ScEmptyState";
import { ScCard } from "@/components/ui/ScCard";
import { useGetMyRecordings } from "@/hooks/useRecordings";

function formatDuration(seconds: number | null): string {
  if (!seconds || seconds <= 0) return "--:--";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function mapRecordingToSession(r: {
  id: string;
  reserva?: { titulo: string; fecha: string; horaInicio: string } | null;
  fechaInicio: string;
  durationSeconds: number | null;
}): Session {
  const date = new Date(r.fechaInicio);
  const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  return {
    id: r.id,
    title: r.reserva?.titulo ?? "Sesion sin titulo",
    date: r.reserva?.fecha ?? r.fechaInicio,
    time: formatDuration(r.durationSeconds),
    month: monthNames[date.getMonth()],
    day: String(date.getDate()).padStart(2, "0"),
    type: `${formatDuration(r.durationSeconds)} min`,
    status: "Finalizada",
  };
}

const listVariants = {
  visible: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export default function HistorialPage() {
  const router = useRouter();
  const { data, isLoading, error, refetch } = useGetMyRecordings({ estado: "FINALIZADA" });

  const recordings = data?.records ?? [];

  const handleVideoPress = (session: Session) => {
    router.push(`/historial/${session.id}`);
  };

  if (isLoading) {
    return (
      <PageTransition>
        <div className="px-5 pt-6 pb-4">
          <h1 className="text-xl font-bold text-slate-800 mb-4">Historial</h1>
          <div className="space-y-3">
            <SessionSkeleton />
            <SessionSkeleton />
            <SessionSkeleton />
          </div>
        </div>
      </PageTransition>
    );
  }

  if (error) {
    return (
      <PageTransition>
        <div className="px-5 pt-6 pb-4">
          <h1 className="text-xl font-bold text-slate-800 mb-4">Historial</h1>
          <ScCard className="p-5 text-center">
            <p className="text-sm text-red-600 mb-3">No se pudieron cargar las grabaciones.</p>
            <button
              onClick={() => refetch()}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#032B5B] bg-[#FFB800] hover:bg-[#e6a600] py-2 px-4 rounded-xl transition-colors"
            >
              <RefreshCw size={16} />
              Reintentar
            </button>
          </ScCard>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-slate-800">Historial</h1>
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
            {recordings.length} sesion{recordings.length !== 1 ? "es" : ""}
          </span>
        </div>

        {recordings.length === 0 ? (
          <ScEmptyState
            icon={Clock}
            title="No hay sesiones en tu historial"
            description="Las sesiones finalizadas apareceran aqui."
          />
        ) : (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={listVariants}
            className="space-y-3"
          >
            {recordings.map((recording) => (
              <motion.div key={recording.id} variants={itemVariants}>
                <ScSessionCard
                  session={mapRecordingToSession(recording)}
                  onVideoPress={handleVideoPress}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </PageTransition>
  );
}
