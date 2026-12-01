import Link from "next/link";
import { ArrowRight, ChevronRight, Inbox } from "lucide-react";

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import type { LeadSummary } from "@/modules/leads/types";

type State = "loading" | "error" | "ready";

function initials(first: string, last: string): string {
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

function confidencePct(score: number | null): number | null {
  return score === null ? null : Math.round(score * 100);
}

function Row({ lead }: { lead: LeadSummary }) {
  const pct = confidencePct(lead.confidenceScore);
  const tone =
    pct === null ? "bg-muted-foreground/40" : pct >= 85 ? "bg-success" : pct < 70 ? "bg-warning" : "bg-secondary";

  return (
    <Link
      href={`/dashboard/leads/${lead.id}`}
      className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-accent/40"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary/15 text-xs font-semibold text-secondary">
        {initials(lead.firstName, lead.lastName)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">
          {lead.firstName} {lead.lastName}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {lead.suggestedPlanName ?? "Sin plan sugerido"}
        </p>
      </div>
      {pct !== null && (
        <div className="hidden items-center gap-2 sm:flex">
          <span className="h-1.5 w-14 overflow-hidden rounded-full bg-muted">
            <span className={`block h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
          </span>
          <span className="w-9 text-right text-xs tabular-nums text-muted-foreground">{pct}%</span>
        </div>
      )}
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}

/** The dashboard's "por revisar" queue: the newest leads whose latest agent result is pending. */
export function PendingLeads({ leads, state }: { leads: LeadSummary[] | null; state: State }) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-base">Pendientes por revisar</CardTitle>
        <CardAction>
          <Link
            href="/dashboard/leads"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-secondary"
          >
            Ir a leads
            <ArrowRight className="size-3.5" />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="pt-1">
        {state === "loading" && (
          <div className="space-y-1 py-1">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        )}

        {state === "error" && (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No pudimos cargar los pendientes.
          </p>
        )}

        {state === "ready" && leads && leads.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <Inbox className="size-6 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No hay leads por revisar. Todo al día.</p>
          </div>
        )}

        {state === "ready" && leads && leads.length > 0 && (
          <div className="-mx-2">
            {leads.map((lead) => (
              <Row key={lead.id} lead={lead} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
