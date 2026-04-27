import React from "react";
import { ChecklistItem } from "./ChecklistItem";
import type { ChecklistItem as ChecklistItemType } from "@/hooks/useChecklist";

interface ChecklistCategoryProps {
  title: string;
  items: ChecklistItemType[];
  onToggleItem: (id: string) => void;
}

export function ChecklistCategory({ title, items, onToggleItem }: ChecklistCategoryProps) {
  if (!items.length) return null;

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
        {title}
      </h3>
      <div className="flex flex-col gap-1">
        {items.map((item) => (
          <ChecklistItem
            key={item.id}
            id={item.id}
            label={item.label}
            checked={item.checked}
            required={item.required}
            onToggle={onToggleItem}
          />
        ))}
      </div>
    </div>
  );
}
