import { ClipboardList, Clock, ThumbsUp, UserCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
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
      {TILES.map(({ key, label, icon: Icon, tint }) => (
        <Card key={key} size="sm">
          <CardContent className="flex items-center gap-3">
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted ${tint}`}>
              <Icon className="size-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{label}</p>
              {stats ? (
                <p className="text-xl font-semibold text-foreground tabular-nums">
                  {stats[key]}
                </p>
              ) : failed ? (
                <p
                  className="text-xl font-semibold text-muted-foreground tabular-nums"
                  title="No pudimos cargar los contadores"
                >
                  —
                </p>
              ) : (
                <Skeleton className="mt-1 h-6 w-10" />
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
