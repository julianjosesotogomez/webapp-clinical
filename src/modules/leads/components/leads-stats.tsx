import { ClipboardList, Clock, ThumbsUp, UserCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { StatTile } from "@/shared/components/stat-tile";
import type { LeadStats } from "@/modules/leads/types";

interface Tile {
  key: keyof LeadStats;
  label: string;
  icon: LucideIcon;
  tint: string;
}

const TILES: Tile[] = [
  { key: "total", label: "Leads totales", icon: ClipboardList, tint: "text-sky-600 dark:text-sky-400" },
  { key: "pendingReview", label: "Por revisar", icon: Clock, tint: "text-amber-600 dark:text-amber-400" },
  { key: "approved", label: "Aprobados", icon: ThumbsUp, tint: "text-emerald-600 dark:text-emerald-400" },
  { key: "converted", label: "Pacientes", icon: UserCheck, tint: "text-primary" },
];

export function LeadsStats({
  stats,
  failed = false,
}: {
  stats: LeadStats | null;
  /** True once the counters request failed — a skeleton forever would read as "still loading". */
  failed?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {TILES.map(({ key, label, icon, tint }) => (
        <StatTile
          key={key}
          label={label}
          value={stats ? stats[key] : null}
          icon={icon}
          tint={tint}
          failed={failed}
        />
      ))}
    </div>
  );
}
