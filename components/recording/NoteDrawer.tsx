import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X } from "lucide-react";
import { cn } from "../../lib/utils";

interface NoteDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (note: string) => void;
  className?: string;
}

export function NoteDrawer({ isOpen, onClose, onSave, className }: NoteDrawerProps) {
  const [text, setText] = useState("");

  const handleSave = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSave(trimmed);
    setText("");
    onClose();
  }, [text, onSave, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={cn("absolute inset-0 z-50", className)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Drawer */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl"
          >
            <div className="px-5 pt-4 pb-8">
              {/* Handle */}
              <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto mb-4" />

              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-[#032B5B]">
                  <MessageSquare size={18} className="stroke-[2.5px]" />
                  <span className="font-bold text-base">Nota rapida</span>
                </div>
                <button
                  onClick={onClose}
                  className="p-1 hover:bg-slate-100 rounded-full transition-colors"
                  aria-label="Cerrar"
                >
                  <X size={20} className="text-slate-500" />
                </button>
              </div>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Escribe una nota sobre lo que esta ocurriendo..."
                className="w-full h-28 p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-[#1e293b] placeholder:text-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-[#FFB800]/50 focus:border-[#FFB800]"
              />

              <button
                onClick={handleSave}
                disabled={!text.trim()}
                className={cn(
                  "w-full mt-4 py-3 rounded-xl font-bold text-sm transition-colors",
                  "bg-[#FFB800] hover:bg-[#e6a600] text-[#032B5B]",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                Guardar nota
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
