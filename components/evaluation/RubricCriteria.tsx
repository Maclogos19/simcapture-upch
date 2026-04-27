"use client";

import React from "react";
import { ChevronDown, ChevronUp, MessageSquare } from "lucide-react";
import { ScoreSelector } from "./ScoreSelector";
import type { RubricCriterion } from "@/hooks/useEvaluation";

interface RubricCriteriaProps {
  criteria: RubricCriterion;
  score: number;
  onScoreChange: (score: number) => void;
  comment: string;
  onCommentChange: (comment: string) => void;
}

export function RubricCriteria({
  criteria,
  score,
  onScoreChange,
  comment,
  onCommentChange,
}: RubricCriteriaProps) {
  const [showComment, setShowComment] = React.useState(false);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-slate-800">{criteria.nombre}</h3>
          {criteria.descripcion && (
            <p className="text-xs text-slate-500 mt-0.5">{criteria.descripcion}</p>
          )}
        </div>
        <span className="text-xs font-medium text-slate-400 shrink-0">
          Máx: {criteria.puntajeMaximo}
        </span>
      </div>

      <ScoreSelector
        max={criteria.puntajeMaximo}
        value={score}
        onChange={onScoreChange}
      />

      <button
        type="button"
        onClick={() => setShowComment((prev) => !prev)}
        className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#032B5B] transition-colors"
      >
        <MessageSquare size={14} />
        {showComment ? "Ocultar comentario" : "Agregar comentario"}
        {showComment ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {showComment && (
        <textarea
          value={comment}
          onChange={(e) => onCommentChange(e.target.value)}
          placeholder="Comentario sobre este criterio..."
          rows={3}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#032B5B]/20 resize-none"
        />
      )}
    </div>
  );
}
