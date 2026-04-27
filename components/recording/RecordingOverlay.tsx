import React, { useRef, useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { RecordingTimer } from "./RecordingTimer";
import { RecordingControls, RecordingStatus } from "./RecordingControls";
import { MarkerToast } from "./MarkerToast";
import { NoteDrawer } from "./NoteDrawer";
import { uploadRecording, generateRecordingPath } from "../../lib/supabase/storage";
import { cn } from "../../lib/utils";

interface Marker {
  timestamp: number;
  label: string;
  color: string;
}

interface Note {
  timestamp: number;
  text: string;
}

interface RecordingOverlayProps {
  reservaId: string;
  onFinalize?: () => void;
  onCancel?: () => void;
}

export function RecordingOverlay({
  reservaId,
  onFinalize,
  onCancel,
}: RecordingOverlayProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordingIdRef = useRef<string | null>(null);
  const startTimeRef = useRef<number>(0);

  const [status, setStatus] = useState<RecordingStatus>("idle");
  const [startTime, setStartTime] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [noteDrawerOpen, setNoteDrawerOpen] = useState(false);
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [error, setError] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setToastVisible(true);
    window.setTimeout(() => setToastVisible(false), 2000);
  }, []);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("No se pudo acceder a la camara. Verifica los permisos.");
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [startCamera]);

  const handleStart = useCallback(async () => {
    if (!streamRef.current) {
      setError("La camara no esta lista.");
      return;
    }

    try {
      // Crear registro en DB
      const res = await fetch("/api/recordings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reservaId,
          deviceType: typeof window !== "undefined" ? navigator.platform : "unknown",
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to create recording");
      }

      const data = await res.json();
      recordingIdRef.current = data.id;

      const mediaRecorder = new MediaRecorder(streamRef.current, {
        mimeType: "video/webm;codecs=vp9,opus",
      });

      chunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        // TODO: upload blob to Supabase Storage or handle locally
        console.log("Recording stopped. Blob size:", blob.size);
      };

      mediaRecorder.start(1000);
      mediaRecorderRef.current = mediaRecorder;

      const now = Date.now();
      startTimeRef.current = now;
      setStartTime(now);
      setStatus("recording");
    } catch (err) {
      console.error("Error starting recording:", err);
      setError("No se pudo iniciar la grabacion.");
    }
  }, [reservaId]);

  const handleStop = useCallback(async () => {
    setStatus("finalizing");

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }

    const recordingId = recordingIdRef.current;
    const duration = startTimeRef.current
      ? Math.floor((Date.now() - startTimeRef.current) / 1000)
      : 0;

    try {
      if (recordingId) {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        let fileUrl: string | null = null;

        if (blob.size > 0) {
          const path = generateRecordingPath("user", recordingId);
          const uploadResult = await uploadRecording(blob, path);
          if (uploadResult.error) {
            console.error("Upload error:", uploadResult.error);
          } else {
            fileUrl = uploadResult.publicUrl;
          }
        }

        await fetch(`/api/recordings/${recordingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            durationSeconds: duration,
            fileUrl,
            fileSize: blob.size,
          }),
        });
      }
    } catch (err) {
      console.error("Error finalizing recording:", err);
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }

    onFinalize?.();
    router.push(`/historial`);
  }, [markers, notes, onFinalize, reservaId, router]);

  const handlePause = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.pause();
      setStatus("paused");
    }
  }, []);

  const handleResume = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "paused") {
      mediaRecorderRef.current.resume();
      setStatus("recording");
    }
  }, []);

  const handleMarker = useCallback(
    async (label: string, color: string) => {
      const marker: Marker = {
        timestamp: Date.now(),
        label,
        color,
      };
      setMarkers((prev) => [...prev, marker]);
      showToast(`Marcador guardado: ${label}`);

      const recordingId = recordingIdRef.current;
      if (recordingId) {
        try {
          await fetch(`/api/recordings/${recordingId}/marker`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(marker),
          });
        } catch (err) {
          console.error("Error saving marker:", err);
        }
      }
    },
    [showToast]
  );

  const handleNoteSave = useCallback(
    async (text: string) => {
      const note: Note = {
        timestamp: Date.now(),
        text,
      };
      setNotes((prev) => [...prev, note]);
      showToast("Nota guardada");

      const recordingId = recordingIdRef.current;
      if (recordingId) {
        try {
          await fetch(`/api/recordings/${recordingId}/note`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(note),
          });
        } catch (err) {
          console.error("Error saving note:", err);
        }
      }
    },
    [showToast]
  );

  const handleCancel = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    onCancel?.();
    router.back();
  }, [onCancel, router]);

  const isRecordingOrPaused = status === "recording" || status === "paused";

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      {/* Video preview */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Dark overlay during idle / paused */}
      {status !== "recording" && (
        <div className="absolute inset-0 bg-black/60 z-10" />
      )}

      {/* Idle state content */}
      {status === "idle" && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center">
          <div className="mb-8 text-white text-center px-6">
            <h1 className="text-xl font-bold mb-2">Preparar grabacion</h1>
            <p className="text-white/70 text-sm">
              La camara esta activa. Posiciona el dispositivo y presiona iniciar
              cuando este listo.
            </p>
          </div>
          <RecordingControls
            status={status}
            onStart={handleStart}
            onStop={handleStop}
            onPause={handlePause}
            onResume={handleResume}
            onMarker={handleMarker}
            onNote={() => setNoteDrawerOpen(true)}
          />
          <button
            onClick={handleCancel}
            className="mt-8 text-white/60 text-sm hover:text-white transition-colors"
          >
            Cancelar y volver
          </button>
        </div>
      )}

      {/* Recording / Paused overlay */}
      {isRecordingOrPaused && (
        <div className="absolute inset-0 z-20 flex flex-col justify-between py-6 px-5">
          {/* Top bar */}
          <div className="flex items-start justify-between">
            {/* REC indicator */}
            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-full">
              <span
                className={cn(
                  "w-2.5 h-2.5 rounded-full bg-[#D32F2F]",
                  status === "recording" && "animate-pulse"
                )}
              />
              <span className="text-white text-xs font-bold tracking-wider">
                REC
              </span>
              {status === "paused" && (
                <span className="text-white/80 text-xs font-semibold ml-1">
                  PAUSA
                </span>
              )}
            </div>

            {/* Timer */}
            <div className="bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-full">
              <RecordingTimer startTime={startTime} />
            </div>
          </div>

          {/* Markers list (optional mini log) */}
          {markers.length > 0 && (
            <div className="flex-1 overflow-hidden flex flex-col justify-end mb-4 pointer-events-none">
              <div className="space-y-1 max-h-32 overflow-hidden">
                {markers.slice(-3).map((m, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 bg-black/40 backdrop-blur-sm px-3 py-1 rounded-full w-fit"
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: m.color }}
                    />
                    <span className="text-white text-xs font-medium">
                      {m.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom controls */}
          <div className="pb-safe">
            <RecordingControls
              status={status}
              onStart={handleStart}
              onStop={handleStop}
              onPause={handlePause}
              onResume={handleResume}
              onMarker={handleMarker}
              onNote={() => setNoteDrawerOpen(true)}
            />
          </div>
        </div>
      )}

      {/* Finalizing overlay */}
      {status === "finalizing" && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/80">
          <div className="w-12 h-12 border-4 border-white/20 border-t-[#FFB800] rounded-full animate-spin mb-4" />
          <div className="text-white font-bold text-lg mb-1">
            Finalizando grabacion
          </div>
          <div className="text-white/60 text-sm">
            Procesando video y guardando marcadores...
          </div>
        </div>
      )}

      {/* Error overlay */}
      {error && status === "idle" && (
        <div className="absolute top-20 left-4 right-4 z-40 bg-red-600 text-white px-4 py-3 rounded-xl text-sm shadow-lg">
          {error}
        </div>
      )}

      {/* Toast */}
      <MarkerToast message={toastMessage} visible={toastVisible} />

      {/* Note Drawer */}
      <NoteDrawer
        isOpen={noteDrawerOpen}
        onClose={() => setNoteDrawerOpen(false)}
        onSave={handleNoteSave}
      />
    </div>
  );
}
