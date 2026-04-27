"use client";

import React from "react";
import { Award } from "lucide-react";

interface EvaluationSummaryProps {
  puntajeTotal: number;
  puntajeMaximo: number;
  comentarioGeneral: string;
  onComentarioChange: (value: string) => void;
  readonly?: boolean;
}

export function EvaluationSummary({
  puntajeTotal,
  puntajeMaximo,
  comentarioGeneral,
  onComentarioChange,
  readonly = false,
}: EvaluationSummaryProps) {
  const percentage = puntajeMaximo > 0 ? Math.round((puntajeTotal / puntajeMaximo) * 100) : 0;
  const isApproved = percentage >= 70;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#032B5B] flex items-center justify-center text-white">
            <Award size={22} />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider">Puntaje total</p>
            <p className="text-2xl font-bold text-slate-800">
              {puntajeTotal} <span className="text-sm font-normal text-slate-400">/ {puntajeMaximo}</span>
            </p>
          </div>
        </div>
        <div className="text-right">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
              isApproved
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {percentage}% — {isApproved ? "Aprobado" : "En desarrollo"}
          </span>
        </div>
      </div>

      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isApproved ? "bg-emerald-500" : "bg-[#FFB800]"
          }`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>

      {readonly ? (
        comentarioGeneral && (
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs font-medium text-slate-500 mb-1">Comentarios generales</p>
            <p className="text-sm text-slate-700">{comentarioGeneral}</p>
          </div>
        )
      ) : (
        <textarea
          value={comentarioGeneral}
          onChange={(e) => onComentarioChange(e.target.value)}
          placeholder="Comentarios generales sobre la sesión..."
          rows={4}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#032B5B]/20 resize-none"
        />
      )}
    </div>
  );
}
