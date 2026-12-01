import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";

/**
 * A single dashboard counter: an icon chip, a label, and a number. Shared by the leads and
 * patients summaries so every KPI card on the console looks and behaves the same.
 *
 * `value === null` means "not here yet": a skeleton while loading, or — once `failed` is true —
 * a dash, so a counter whose request failed never spins forever while the rest of the page renders.
 */
export function StatTile({
  label,
  value,
  icon: Icon,
  tint = "text-primary",
  failed = false,
}: {
  label: string;
  value: number | null;
  icon: LucideIcon;
  /** Text-color utility for the icon (e.g. `text-info`, `text-emerald-600`). */
  tint?: string;
  failed?: boolean;
}) {
  return (
    <Card size="sm">
      <CardContent className="flex items-center gap-3">
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted ${tint}`}
        >
          <Icon className="size-4.5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          {value !== null ? (
            <p className="text-xl font-semibold text-foreground tabular-nums">{value}</p>
          ) : failed ? (
            <p
              className="text-xl font-semibold text-muted-foreground tabular-nums"
              title="No pudimos cargar el dato"
            >
              —
            </p>
          ) : (
            <Skeleton className="mt-1 h-6 w-10" />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
