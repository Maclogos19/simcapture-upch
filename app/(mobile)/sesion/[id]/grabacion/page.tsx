"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { RecordingOverlay } from "@/components/recording/RecordingOverlay";

export default function GrabacionPage() {
  const params = useParams();
  const router = useRouter();
  const reservaId = params.id as string;

  return (
    <div className="fixed inset-0 z-[100] bg-black">
      <RecordingOverlay
        reservaId={reservaId}
        onFinalize={() => {
          // La navegacion ya se maneja dentro de RecordingOverlay
        }}
        onCancel={() => {
          router.back();
        }}
      />
    </div>
  );
}
