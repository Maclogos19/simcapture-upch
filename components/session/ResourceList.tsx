import React from "react";
import { Package, Cpu, Users } from "lucide-react";
import { ScCard } from "@/components/ui/ScCard";
import { cn } from "@/lib/utils";

interface ResourceItem extends Record<string, unknown> {
  name: string;
  quantity?: string | number;
}

interface ResourceListProps {
  materials?: ResourceItem[];
  simulators?: ResourceItem[];
  actors?: Array<Record<string, unknown>>;
  className?: string;
}

function ResourceSection({
  title,
  icon: Icon,
  items,
  getLabel,
}: {
  title: string;
  icon: React.ElementType;
  items: Array<Record<string, unknown>> | undefined;
  getLabel: (item: Record<string, unknown>) => string;
}) {
  if (!items || items.length === 0) return null;

  return (
    <div className="mb-4 last:mb-0">
      <div className="flex items-center gap-2 mb-2">
        <Icon size={16} className="text-[#032B5B]" />
        <h4 className="text-sm font-semibold text-slate-700">{title}</h4>
      </div>
      <ul className="space-y-1.5 pl-6">
        {items.map((item, idx) => (
          <li key={idx} className="text-sm text-slate-600">
            {getLabel(item)}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ResourceList({ materials, simulators, actors, className }: ResourceListProps) {
  const hasAny =
    (materials && materials.length > 0) ||
    (simulators && simulators.length > 0) ||
    (actors && actors.length > 0);

  if (!hasAny) return null;

  return (
    <ScCard className={cn("p-4", className)}>
      <h3 className="text-sm font-bold text-[#032B5B] mb-3 uppercase tracking-wide">
        Recursos
      </h3>
      <ResourceSection
        title="Materiales"
        icon={Package}
        items={materials}
        getLabel={(item) => {
          const qty = item.quantity ?? item.cantidad ?? "";
          const name = String(item.name ?? item.nombre ?? "");
          return qty ? `${name} (x${qty})` : name;
        }}
      />
      <ResourceSection
        title="Simuladores"
        icon={Cpu}
        items={simulators}
        getLabel={(item) => {
          const qty = item.quantity ?? item.cantidad ?? "";
          const name = String(item.name ?? item.nombre ?? "");
          return qty ? `${name} (x${qty})` : name;
        }}
      />
      <ResourceSection
        title="Actores Simulados"
        icon={Users}
        items={actors}
        getLabel={(item) => {
          const profile = String(item.profile ?? item.perfil ?? "");
          const age = item.age ?? item.edad ?? "";
          const reaction = item.reaction ?? item.reaccion ?? "";
          const parts = [profile, age && `Edad: ${age}`, reaction && `Reaccion: ${reaction}`].filter(Boolean);
          return parts.join(" - ") || "Actor";
        }}
      />
    </ScCard>
  );
}
