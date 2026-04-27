import React, { useEffect, useState } from "react";
import { cn } from "../../lib/utils";

interface RecordingTimerProps {
  startTime: number;
  className?: string;
}

function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => n.toString().padStart(2, "0");

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

export function RecordingTimer({ startTime, className }: RecordingTimerProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(Date.now() - startTime);
    }, 1000);

    setElapsed(Date.now() - startTime);

    return () => clearInterval(interval);
  }, [startTime]);

  return (
    <div
      className={cn(
        "font-mono text-white text-2xl font-bold tabular-nums drop-shadow-md",
        className
      )}
    >
      {formatElapsed(elapsed)}
    </div>
  );
}
