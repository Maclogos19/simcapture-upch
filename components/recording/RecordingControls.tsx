import React from "react";
import { Pause, Play, MessageSquare } from "lucide-react";
import { cn } from "../../lib/utils";
import { hapticLight } from "../../lib/haptics";

export type RecordingStatus = "idle" | "recording" | "paused" | "finalizing";

interface QuickMarker {
  label: string;
  color: string;
  bgClass: string;
}

const QUICK_MARKERS: QuickMarker[] = [
  { label: "Codigo Azul", color: "#1976D2", bgClass: "bg-blue-600" },
  { label: "RCP Iniciada", color: "#D32F2F", bgClass: "bg-red-600" },
  { label: "Medicacion", color: "#388E3C", bgClass: "bg-green-600" },
  { label: "Complicacion", color: "#F57C00", bgClass: "bg-orange-600" },
];

interface RecordingControlsProps {
  status: RecordingStatus;
  onStart: () => void;
  onStop: () => void;
  onPause: () => void;
  onResume: () => void;
  onMarker: (label: string, color: string) => void;
  onNote: () => void;
  className?: string;
}

export function RecordingControls({
  status,
  onStart,
  onStop,
  onPause,
  onResume,
  onMarker,
  onNote,
  className,
}: RecordingControlsProps) {
  const isIdle = status === "idle";
  const isRecording = status === "recording";
  const isPaused = status === "paused";
  const isFinalizing = status === "finalizing";

  const handleMarker = (label: string, color: string) => {
    hapticLight();
    onMarker(label, color);
  };

  if (isFinalizing) {
    return (
      <div className={cn("flex items-center justify-center", className)}>
        <div className="text-white/80 text-sm font-medium animate-pulse">
          Finalizando grabacion...
        </div>
      </div>
    );
  }

  if (isIdle) {
    return (
      <div className={cn("flex flex-col items-center gap-6", className)}>
        <div className="text-white/70 text-sm text-center px-8 leading-relaxed">
          Asegurate de que la camara tenga buena visibilidad del area de
          simulacion antes de iniciar.
        </div>
        <button
          onClick={onStart}
          className={cn(
            "flex items-center gap-3 px-8 py-4 rounded-full",
            "bg-[#D32F2F] hover:bg-[#b71c1c] text-white",
            "font-bold text-base shadow-lg transition-transform active:scale-95"
          )}
        >
          <span className="w-3 h-3 rounded-full bg-white animate-pulse" />
          Iniciar Grabacion
        </button>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col items-center gap-5", className)}>
      {/* Quick markers */}
      <div className="flex flex-wrap justify-center gap-2 px-4">
        {QUICK_MARKERS.map((m) => (
          <button
            key={m.label}
            onClick={() => handleMarker(m.label, m.color)}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-semibold text-white",
              "shadow-md transition-transform active:scale-95",
              m.bgClass
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Main controls */}
      <div className="flex items-center gap-6">
        {/* Pause / Resume */}
        <button
          onClick={isPaused ? onResume : onPause}
          className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center",
            "bg-white/20 hover:bg-white/30 text-white",
            "backdrop-blur-sm transition-colors"
          )}
          aria-label={isPaused ? "Reanudar" : "Pausar"}
        >
          {isPaused ? <Play size={20} fill="white" /> : <Pause size={20} fill="white" />}
        </button>

        {/* Stop */}
        <button
          onClick={onStop}
          className={cn(
            "w-16 h-16 rounded-full flex items-center justify-center",
            "border-4 border-white/90 shadow-xl",
            "bg-transparent transition-transform active:scale-95"
          )}
          aria-label="Detener grabacion"
        >
          <div className="w-6 h-6 rounded-sm bg-[#D32F2F]" />
        </button>

        {/* Note */}
        <button
          onClick={onNote}
          className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center",
            "bg-white/20 hover:bg-white/30 text-white",
            "backdrop-blur-sm transition-colors"
          )}
          aria-label="Agregar nota"
        >
          <MessageSquare size={20} />
        </button>
      </div>
    </div>
  );
}
