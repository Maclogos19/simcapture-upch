"use client";

import React from "react";
import { motion } from "framer-motion";
import { Settings, Bell, ChevronRight, RefreshCw } from "lucide-react";
import { PageTransition } from "@/components/ui/PageTransition";
import { PullToRefresh } from "@/components/ui/PullToRefresh";
import { HeroSkeleton } from "@/components/ui/HeroSkeleton";
import { SessionSkeleton } from "@/components/ui/SessionSkeleton";
import { ScHeroCard } from "@/components/ui/ScHeroCard";
import { ScSessionCard, type Session } from "@/components/ui/ScSessionCard";
import { ScCard } from "@/components/ui/ScCard";
import { ScIconButton } from "@/components/ui/ScIconButton";
import { ScEmptyState } from "@/components/ui/ScEmptyState";
import { useGetMyReservations, type Reservation } from "@/hooks/useReservations";
import { useGetNotifications } from "@/hooks/useNotifications";

function mapReservationToSession(r: Reservation): Session {
  const date = new Date(`${r.fechaInicio}T00:00:00`);
  const monthNames = [
    "Ene", "Feb", "Mar", "Abr", "May", "Jun",
    "Jul", "Ago", "Sep", "Oct", "Nov", "Dic",
  ];
  const month = monthNames[date.getMonth()];
  const day = String(date.getDate()).padStart(2, "0");

  const statusMap: Record<string, Session["status"]> = {
    PROGRAMADA: "Reserva",
    CONFIRMADA: "Confirmada",
    FINALIZADA: "Finalizada",
  };

  return {
    id: r.id,
    title: r.titulo,
    date: r.fechaInicio,
    time: r.horaInicio,
    month,
    day,
    type: r.tipo,
    status: statusMap[r.estado] || "Reserva",
  };
}

function formatHeroDate(fechaInicio: string, horaInicio: string): string {
  const date = new Date(`${fechaInicio}T${horaInicio}`);
  const weekday = date.toLocaleDateString("es-PE", { weekday: "long" });
  const day = date.getDate();
  const month = date.toLocaleDateString("es-PE", { month: "short" });
  const year = date.getFullYear();
  const time = date.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return `${weekday}, ${day} ${month} ${year}, ${time}`;
}

const listVariants = {
  visible: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export default function HomePage() {
  const {
    data,
    isLoading,
    error,
    refetch,
  } = useGetMyReservations({ estado: "PROGRAMADA,CONFIRMADA" });

  const { unreadCount } = useGetNotifications(5);

  const handleAction = () => {
    // TODO: iniciar grabacion
  };

  const handleVideoPress = (session: Session) => {
    // TODO: accion video
  };

  const reservations = data?.records ?? [];
  const sorted = [...reservations]
    .filter((r) => r.estado === "CONFIRMADA" || r.estado === "PROGRAMADA")
    .sort((a, b) => new Date(a.fechaInicio).getTime() - new Date(b.fechaInicio).getTime());

  const heroReservation = sorted[0];
  const listReservations = sorted.slice(1).map(mapReservationToSession);

  return (
    <PageTransition>
      <PullToRefresh onRefresh={async () => { await refetch(); }}>
        <div className="px-5 pt-6 pb-4">
          {/* Section Header */}
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-slate-800">Mis Simulaciones</h1>
            <button className="text-slate-500 hover:text-slate-700 transition-colors p-1 -mr-1">
              <Settings size={22} />
            </button>
          </div>

          {/* Hero Card - Proxima Sesion */}
          {isLoading ? (
            <HeroSkeleton className="mb-8" />
          ) : heroReservation ? (
            <ScHeroCard
              title={heroReservation.titulo}
              subtitle="Proxima Sesion"
              datetime={formatHeroDate(heroReservation.fechaInicio, heroReservation.horaInicio)}
              location={heroReservation.ubicacion || "Ubicacion por confirmar"}
              actionLabel="Iniciar Grabacion con Camara"
              onAction={handleAction}
              className="mb-8"
            />
          ) : null}

          {/* List Header */}
          <h2 className="text-base font-bold text-slate-800 mb-3">
            Simulaciones Pendientes
          </h2>

          {/* List Items */}
          <div className="space-y-3">
            {isLoading ? (
              <>
                <SessionSkeleton />
                <SessionSkeleton />
                <SessionSkeleton />
              </>
            ) : error ? (
              <ScCard className="p-5 text-center">
                <p className="text-sm text-red-600 mb-3">
                  No se pudieron cargar las simulaciones.
                </p>
                <button
                  onClick={() => refetch()}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#032B5B] bg-[#FFB800] hover:bg-[#e6a600] py-2 px-4 rounded-xl transition-colors"
                >
                  <RefreshCw size={16} />
                  Reintentar
                </button>
              </ScCard>
            ) : listReservations.length === 0 ? (
              <ScEmptyState />
            ) : (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={listVariants}
              >
                {listReservations.map((session) => (
                  <motion.div
                    key={session.id}
                    variants={itemVariants}
                    className="mb-3"
                  >
                    <ScSessionCard
                      session={session}
                      onVideoPress={handleVideoPress}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Notification Banner */}
            {unreadCount > 0 && (
              <ScCard className="p-4 flex items-center gap-3 mt-2">
                <ScIconButton
                  icon={Bell}
                  size={16}
                  variant="default"
                  className="bg-[#FFF4D9] text-[#FFB800]"
                  ariaLabel="Notificaciones"
                />
                <div className="flex-1">
                  <h4 className="font-bold text-slate-800 text-sm">Notificaciones</h4>
                  <p className="text-xs text-slate-500">
                    Tienes {unreadCount} notificacion{unreadCount > 1 ? "es" : ""} sin leer
                  </p>
                </div>
                <ChevronRight size={18} className="text-slate-400 shrink-0" />
              </ScCard>
            )}
          </div>
        </div>
      </PullToRefresh>
    </PageTransition>
  );
}
