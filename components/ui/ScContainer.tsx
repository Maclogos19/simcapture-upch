import React from "react";
import { cn } from "../../lib/utils";

interface ScContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function ScContainer({ children, className }: ScContainerProps) {
  return (
    <div
      className={cn(
        "h-[100dvh] flex flex-col overflow-hidden relative",
        "sm:max-w-md sm:mx-auto sm:border-x sm:border-slate-200 sm:shadow-2xl",
        className
      )}
    >
      {children}
    </div>
  );
}
