"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, Play, Pause, Bookmark, MessageSquare, FileText } from "lucide-react";
import { PageTransition } from "@/components/ui/PageTransition";
import { ScCard } from "@/components/ui/ScCard";
import { ScBadge } from "@/components/ui/ScBadge";
import { useGetRecordingDetail } from "@/hooks/useRecordingDetail";
import { useGetEvaluation } from "@/hooks/useEvaluation";

interface Marker {
  id: string;
  timestamp: number;
  label: string;
  color?: string;
}

interface Note {
  id: string;
  timestamp: number;
  text: string;
}

function formatDuration(seconds: number | null): string {
  if (!seconds || seconds <= 0) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatTimeFromMs(ms: number, startMs: number): string {
  const diff = Math.max(0, ms - startMs);
  const totalSeconds = Math.floor(diff / 1000);
  return formatDuration(totalSeconds);
}

export default function HistorialDetallePage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id ?? "");

  const { data: recording, isLoading } = useGetRecordingDetail(id);
  const { data: evaluation } = useGetEvaluation(recording?.reservaId ?? "");

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);

  const handlePlayPause = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (seconds: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = seconds;
  };

  const startMs = recording ? new Date(recording.fechaInicio).getTime() : 0;

  let markers: Marker[] = [];
  try {
    const parsed = JSON.parse(recording?.marcadoresJson ?? "[]");
    if (Array.isArray(parsed)) markers = parsed;
  } catch {
    markers = [];
  }

  let notes: Note[] = [];
  try {
    const parsed = JSON.parse(recording?.notasJson ?? "[]");
    if (Array.isArray(parsed)) notes = parsed;
  } catch {
    notes = [];
  }

  if (isLoading) {
    return (
      <PageTransition>
        <div className="px-5 pt-6 pb-4">
          <div className="animate-pulse space-y-4">
            <div className="h-56 bg-slate-200 rounded-2xl" />
            <div className="h-24 bg-slate-200 rounded-2xl" />
            <div className="h-32 bg-slate-200 rounded-2xl" />
          </div>
        </div>
      </PageTransition>
    );
  }

  if (!recording) {
    return (
      <PageTransition>
        <div className="px-5 pt-6 pb-4 text-center">
          <p className="text-sm text-slate-500">Grabacion no encontrada.</p>
          <button onClick={() => router.push("/historial")} className="mt-3 text-sm font-semibold text-[#032B5B]">
            Volver al historial
          </button>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="px-5 pt-6 pb-4 space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2 -ml-2 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <ChevronLeft size={22} className="text-slate-600" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-slate-800 truncate">
              {recording.reserva?.titulo ?? "Sesion sin titulo"}
            </h1>
            <p className="text-xs text-slate-500">
              {new Date(recording.fechaInicio).toLocaleDateString("es-PE", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
              {" "}· {formatDuration(recording.durationSeconds)}
            </p>
          </div>
        </div>

        {/* Video Player */}
        <div className="relative rounded-2xl overflow-hidden bg-black aspect-video">
          {recording.fileUrl ? (
            <>
              <video
                ref={videoRef}
                src={recording.fileUrl}
                className="w-full h-full object-contain"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
              />
              <button
                onClick={handlePlayPause}
                className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition-colors"
              >
                {!isPlaying && (
                  <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                    <Play size={28} className="text-[#032B5B] ml-1" />
                  </div>
                )}
              </button>
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center">
                <Pause size={32} className="text-slate-500 mx-auto mb-2" />
                <p className="text-sm text-slate-400">Video en procesamiento</p>
              </div>
            </div>
          )}
        </div>

        {/* Info */}
        <ScCard className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Solicitante</span>
            <span className="text-xs font-medium text-slate-700">{recording.reserva?.solicitante ?? "-"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Estado</span>
            <ScBadge status="Finalizada" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Duracion</span>
            <span className="text-xs font-medium text-slate-700">{formatDuration(recording.durationSeconds)}</span>
          </div>
        </ScCard>

        {/* Markers */}
        {markers.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Bookmark size={16} className="text-[#032B5B]" />
              Marcadores de tiempo
            </h2>
            <div className="flex flex-wrap gap-2">
              {markers.map((marker) => (
                <button
                  key={marker.id}
                  onClick={() => handleSeek(Math.floor((marker.timestamp - startMs) / 1000))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 shadow-sm hover:border-[#032B5B]/30 transition-colors"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: marker.color ?? "#FFB800" }}
                  />
                  {formatTimeFromMs(marker.timestamp, startMs)}
                  <span className="text-slate-600">{marker.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        {notes.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <MessageSquare size={16} className="text-[#032B5B]" />
              Notas del instructor
            </h2>
            <div className="space-y-2">
              {notes.map((note) => (
                <ScCard key={note.id} className="p-3">
                  <div className="flex items-start gap-3">
                    <span className="text-[10px] font-mono font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                      {formatTimeFromMs(note.timestamp, startMs)}
                    </span>
                    <p className="text-sm text-slate-700">{note.text}</p>
                  </div>
                </ScCard>
              ))}
            </div>
          </div>
        )}

        {/* Evaluation */}
        {evaluation && (
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <FileText size={16} className="text-[#032B5B]" />
              Evaluacion
            </h2>
            <ScCard className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">Puntaje</p>
                  <p className="text-lg font-bold text-slate-800">
                    {evaluation.puntajeTotal ?? 0} / {evaluation.puntajeMaximo ?? 0}
                  </p>
                </div>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full ${
                    (evaluation.puntajeTotal ?? 0) / (evaluation.puntajeMaximo ?? 1) >= 0.7
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {evaluation.estado === "COMPLETADA" ? "Completada" : "Borrador"}
                </span>
              </div>
              {evaluation.comentarioGeneral && (
                <p className="mt-3 text-sm text-slate-600 border-t border-slate-100 pt-3">
                  {evaluation.comentarioGeneral}
                </p>
              )}
            </ScCard>
          </div>
        )}

        {/* Evaluate button */}
        {!evaluation && recording.reserva?.scenarioId && (
          <button
            onClick={() => router.push(`/sesion/${recording.reservaId}/evaluacion`)}
            className="w-full py-3 rounded-xl bg-[#FFB800] text-[#032B5B] font-bold text-sm hover:bg-[#e6a600] transition-colors shadow-md"
          >
            Evaluar sesion
          </button>
        )}
      </div>
    </PageTransition>
  );
}
