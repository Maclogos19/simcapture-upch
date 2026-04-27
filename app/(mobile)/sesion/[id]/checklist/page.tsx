"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Video,
} from "lucide-react";

import { PageTransition } from "@/components/ui/PageTransition";
import { ScCard } from "@/components/ui/ScCard";
import { ScActionButton } from "@/components/ui/ScActionButton";
import { ProgressBar } from "@/components/session/ProgressBar";
import { ChecklistCategory } from "@/components/session/ChecklistCategory";
import { useGetReservationDetail } from "@/hooks/useReservationDetail";
import {
  useGetChecklist,
  useCreateChecklist,
  useUpdateChecklist,
  type ChecklistItem,
} from "@/hooks/useChecklist";

const DEFAULT_ITEMS = [
  {
    id: "equip-maniqui",
    label: "Maniqui funcional y posicionado",
    category: "Equipamiento",
    required: true,
  },
  {
    id: "equip-monitores",
    label: "Monitores de signos vitales activos",
    category: "Equipamiento",
    required: true,
  },
  {
    id: "equip-desfibrilador",
    label: "Desfibrilador disponible y cargado",
    category: "Equipamiento",
    required: true,
  },
  {
    id: "amb-aula",
    label: "Aula lista y organizada",
    category: "Ambiente",
    required: true,
  },
  {
    id: "amb-luz",
    label: "Iluminacion adecuada",
    category: "Ambiente",
    required: false,
  },
  {
    id: "amb-sonido",
    label: "Sistema de sonido operativo",
    category: "Ambiente",
    required: false,
  },
  {
    id: "doc-guia",
    label: "Guia impresa o digital disponible",
    category: "Documentacion",
    required: true,
  },
  {
    id: "doc-eval",
    label: "Instrumento de evaluacion listo",
    category: "Documentacion",
    required: true,
  },
  {
    id: "seg-extintor",
    label: "Extintor accesible y vigente",
    category: "Seguridad",
    required: true,
  },
  {
    id: "seg-kit",
    label: "Kit de emergencia completo",
    category: "Seguridad",
    required: true,
  },
];

function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-slate-200 rounded-xl ${className}`} />
  );
}

const listVariants = {
  visible: { transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
};

export default function ChecklistPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === "string" ? params.id : "";

  const {
    data: reservation,
    isLoading: loadingReservation,
    error: reservationError,
    refetch: refetchReservation,
  } = useGetReservationDetail(id);

  const {
    data: checklist,
    isLoading: loadingChecklist,
    error: checklistError,
  } = useGetChecklist(id);

  const createChecklist = useCreateChecklist();
  const updateChecklist = useUpdateChecklist(id);

  const [localItems, setLocalItems] = useState<ChecklistItem[]>([]);
  const [initialized, setInitialized] = useState(false);
  const createSent = useRef(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    createSent.current = false;
    setInitialized(false);
    setLocalItems([]);
  }, [id]);

  useEffect(() => {
    if (initialized) return;
    if (checklist?.items) {
      setLocalItems(checklist.items);
      setInitialized(true);
    }
  }, [checklist, initialized]);

  useEffect(() => {
    if (!checklistError || createSent.current || createChecklist.isPending) return;
    const msg = checklistError instanceof Error ? checklistError.message : "";
    if (msg.includes("404") || msg.includes("no encontrado")) {
      createSent.current = true;
      createChecklist.mutate(
        { reservaId: id, items: DEFAULT_ITEMS },
        {
          onSuccess: (data) => {
            setLocalItems(data.items);
            setInitialized(true);
          },
          onError: () => {
            createSent.current = false;
          },
        }
      );
    }
  }, [checklistError, createChecklist, id]);

  const handleToggle = (itemId: string) => {
    setLocalItems((prev) =>
      prev.map((it) =>
        it.id === itemId ? { ...it, checked: !it.checked } : it
      )
    );
  };

  useEffect(() => {
    if (!checklist || !localItems.length) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      updateChecklist.mutate({ items: localItems });
    }, 800);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [localItems, checklist, updateChecklist]);

  const progress = useMemo(() => {
    const total = localItems.length;
    if (!total) return 0;
    const checked = localItems.filter((it) => it.checked).length;
    return (checked / total) * 100;
  }, [localItems]);

  const requiredItems = useMemo(
    () => localItems.filter((it) => it.required),
    [localItems]
  );

  const allRequiredChecked = useMemo(() => {
    if (!requiredItems.length) return false;
    return requiredItems.every((it) => it.checked);
  }, [requiredItems]);

  const isCompleted = checklist?.todosListos ?? false;

  const handleConfirmReady = () => {
    if (!allRequiredChecked) return;
    updateChecklist.mutate({ todosListos: true });
  };

  const categories = useMemo(
    () => Array.from(new Set(localItems.map((it) => it.category))),
    [localItems]
  );

  if (loadingReservation || loadingChecklist) {
    return (
      <PageTransition>
        <div className="flex flex-col gap-4 p-4 pb-32">
          <SkeletonBlock className="h-8 w-3/4" />
          <SkeletonBlock className="h-6 w-1/2" />
          <SkeletonBlock className="h-4 w-full" />
          <SkeletonBlock className="h-32 w-full" />
          <SkeletonBlock className="h-32 w-full" />
          <SkeletonBlock className="h-32 w-full" />
        </div>
      </PageTransition>
    );
  }

  if (reservationError || !reservation) {
    return (
      <PageTransition>
        <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
          <AlertCircle size={48} className="text-red-400" />
          <h2 className="text-lg font-semibold text-slate-700">
            No se pudo cargar la reserva
          </h2>
          <p className="text-sm text-slate-500">
            {reservationError instanceof Error
              ? reservationError.message
              : "Ocurrio un error inesperado"}
          </p>
          <button
            onClick={() => refetchReservation()}
            className="flex items-center gap-2 text-sm font-medium text-[#032B5B] hover:underline"
          >
            <RotateCcw size={16} />
            Reintentar
          </button>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="flex flex-col gap-4 p-4 pb-32">
        {/* Header */}
        <div className="flex items-center gap-2 -mx-4 px-4 -mt-4 pt-4 pb-2 bg-white sticky top-0 z-10">
          <button
            type="button"
            onClick={() => router.back()}
            className="p-1 -ml-1 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Volver"
          >
            <ChevronLeft size={22} className="text-[#032B5B]" />
          </button>
          <h1 className="text-lg font-bold text-[#032B5B]">
            Preparacion de Sesion
          </h1>
        </div>

        {/* Subtitle */}
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold text-slate-700">
            {reservation.title}
          </p>
          {reservation.environmentName && (
            <p className="text-xs text-slate-500">
              {reservation.environmentName}
              {reservation.floor ? `, Piso ${reservation.floor}` : ""}
            </p>
          )}
        </div>

        {/* Progress */}
        <ScCard className="p-4">
          <ProgressBar progress={progress} />
        </ScCard>

        {/* Completado banner */}
        {isCompleted && (
          <ScCard className="p-4 bg-emerald-50 border-emerald-200">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={24} className="text-emerald-600 shrink-0" />
              <div>
                <p className="text-sm font-bold text-emerald-800">
                  Preparacion completada
                </p>
                <p className="text-xs text-emerald-600">
                  Todos los items fueron verificados.
                </p>
              </div>
            </div>
          </ScCard>
        )}

        {/* Categories */}
        <motion.div
          className="flex flex-col gap-5"
          initial="hidden"
          animate="visible"
          variants={listVariants}
        >
          {categories.map((category) => (
            <motion.div key={category} variants={itemVariants}>
              <ChecklistCategory
                title={category}
                items={localItems.filter((it) => it.category === category)}
                onToggleItem={handleToggle}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Confirmar todos listos */}
        {!isCompleted && allRequiredChecked && (
          <ScCard className="p-4 border-amber-200 bg-amber-50">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#032B5B]">Todo listo</p>
                <p className="text-xs text-slate-600">
                  Todos los items obligatorios estan verificados.
                </p>
              </div>
              <button
                type="button"
                onClick={handleConfirmReady}
                className="shrink-0 bg-[#FFB800] hover:bg-[#e6a600] text-[#032B5B] font-bold text-xs py-2 px-4 rounded-lg transition-colors"
              >
                Confirmar
              </button>
            </div>
          </ScCard>
        )}

        {/* Sticky action button */}
        <div className="sticky bottom-24 z-10 bg-[#f8fafc] -mx-4 px-4 py-3 border-t border-slate-100">
          <ScActionButton
            onClick={() => router.push(`/sesion/${id}/grabacion`)}
            disabled={!isCompleted}
            className={isCompleted ? "" : "opacity-60 cursor-not-allowed"}
          >
            <Video size={18} />
            Iniciar Grabacion
            <ArrowRight size={18} />
          </ScActionButton>
        </div>
      </div>
    </PageTransition>
  );
}
