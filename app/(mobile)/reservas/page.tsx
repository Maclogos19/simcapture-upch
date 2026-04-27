"use client";

import React from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, Calendar } from "lucide-react";
import { PageTransition } from "@/components/ui/PageTransition";
import { PullToRefresh } from "@/components/ui/PullToRefresh";
import { SessionSkeleton } from "@/components/ui/SessionSkeleton";
import { ScWeekCalendar } from "@/components/ui/ScWeekCalendar";
import { ScSessionCard, type Session } from "@/components/ui/ScSessionCard";
import { useGetMyReservations, type Reservation } from "@/hooks/useReservations";

function getLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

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

const listVariants = {
  visible: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export default function ReservasPage() {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = React.useState<string | null>(
    getLocalDateString(new Date())
  );

  const { data, isLoading, error, refetch } = useGetMyReservations({
    estado: "PROGRAMADA,CONFIRMADA",
  });

  const reservations = data?.records ?? [];

  const highlightedDates = React.useMemo(() => {
    const dates = new Set<string>();
    reservations.forEach((r) => {
      if (r.fechaInicio) dates.add(r.fechaInicio);
    });
    return Array.from(dates);
  }, [reservations]);

  const filteredSessions = React.useMemo(() => {
    let filtered = reservations;
    if (selectedDate) {
      filtered = reservations.filter((r) => r.fechaInicio === selectedDate);
    } else {
      const todayStr = getLocalDateString(new Date());
      filtered = reservations.filter((r) => r.fechaInicio >= todayStr);
    }
    return filtered
      .sort((a, b) => new Date(a.fechaInicio).getTime() - new Date(b.fechaInicio).getTime())
      .map(mapReservationToSession);
  }, [reservations, selectedDate]);

  return (
    <PageTransition>
      <PullToRefresh onRefresh={async () => { await refetch(); }}>
        <div className="px-5 pt-6 pb-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-slate-800">Mis Reservas</h1>
            <button
              className="text-slate-500 hover:text-slate-700 transition-colors p-1 -mr-1"
              aria-label="Filtrar"
            >
              <SlidersHorizontal size={22} />
            </button>
          </div>

          {/* Week Calendar */}
          <ScWeekCalendar
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            highlightedDates={highlightedDates}
            className="-mx-5 px-5 mb-4"
          />

          {/* List */}
          <div className="space-y-3">
            {isLoading ? (
              <>
                <SessionSkeleton />
                <SessionSkeleton />
                <SessionSkeleton />
              </>
            ) : error ? (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 text-center">
                <p className="text-sm text-red-600 mb-3">
                  No se pudieron cargar las reservas.
                </p>
                <button
                  onClick={() => refetch()}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#032B5B] bg-[#FFB800] hover:bg-[#e6a600] py-2 px-4 rounded-xl transition-colors"
                >
                  Reintentar
                </button>
              </div>
            ) : filteredSessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <Calendar size={40} className="text-slate-300 mb-3" />
                <h3 className="text-sm font-semibold text-slate-500">
                  No hay simulaciones este día
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Selecciona otra fecha para ver tus reservas.
                </p>
              </div>
            ) : (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={listVariants}
                className="space-y-3"
              >
                {filteredSessions.map((session) => (
                  <motion.div
                    key={session.id}
                    variants={itemVariants}
                  >
                    <ScSessionCard
                      session={session}
                      onClick={() => router.push(`/reservas/${session.id}`)}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </PullToRefresh>
    </PageTransition>
  );
}
