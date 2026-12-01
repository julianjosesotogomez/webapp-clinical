"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, UserCheck, UserPlus } from "lucide-react";

import { StatTile } from "@/shared/components/stat-tile";
import { LeadsStats } from "@/modules/leads/components/leads-stats";
import { PendingLeads } from "@/modules/dashboard/components/pending-leads";
import { AssistantPanel } from "@/modules/dashboard/components/assistant-panel";
import { getLeads, getLeadStats } from "@/modules/leads/services/leads-client";
import { getPatientStats } from "@/modules/patients/services/patients-client";
import { getAppointments } from "@/modules/appointments/services/appointments-client";
import { currentWeekRange } from "@/modules/appointments/week";
import { formatDate } from "@/shared/format";
import type { LeadStats, LeadSummary } from "@/modules/leads/types";
import type { PatientStats } from "@/modules/patients/types";

type SectionState = "loading" | "error" | "ready";

function greeting(hour: number): string {
  if (hour < 12) return "Buenos días";
  if (hour < 19) return "Buenas tardes";
  return "Buenas noches";
}

function SectionHeader({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-sm font-semibold tracking-tight text-foreground">{title}</h2>
      <Link
        href={href}
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-secondary"
      >
        Ver todos
        <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );
}

export default function DashboardHome() {
  const [leadStats, setLeadStats] = useState<LeadStats | null>(null);
  const [leadStatsFailed, setLeadStatsFailed] = useState(false);

  const [patientStats, setPatientStats] = useState<PatientStats | null>(null);
  const [patientStatsFailed, setPatientStatsFailed] = useState(false);

  const [weekCount, setWeekCount] = useState<number | null>(null);
  const [weekFailed, setWeekFailed] = useState(false);

  const [pending, setPending] = useState<LeadSummary[] | null>(null);
  const [pendingState, setPendingState] = useState<SectionState>("loading");

  // Each counter loads independently: one failing request shows a dash, never a blank dashboard.
  useEffect(() => {
    let active = true;

    getLeadStats()
      .then((r) => {
        if (!active) return;
        setLeadStats(r);
        setLeadStatsFailed(false);
      })
      .catch(() => active && setLeadStatsFailed(true));

    getPatientStats()
      .then((r) => {
        if (!active) return;
        setPatientStats(r);
        setPatientStatsFailed(false);
      })
      .catch(() => active && setPatientStatsFailed(true));

    const { from, to } = currentWeekRange();
    getAppointments({ from, to })
      .then((list) => {
        if (!active) return;
        setWeekCount(list.filter((a) => a.status !== "cancelled").length);
        setWeekFailed(false);
      })
      .catch(() => active && setWeekFailed(true));

    getLeads({ reviewStatus: "pending", page: 1, pageSize: 5 })
      .then((r) => {
        if (!active) return;
        setPending(r.items);
        setPendingState("ready");
      })
      .catch(() => active && setPendingState("error"));

    return () => {
      active = false;
    };
  }, []);

  const today = new Date();

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {greeting(today.getHours())}
        </h1>
        <p className="text-sm text-muted-foreground">
          Resumen de su consultorio · {formatDate(today.toISOString())}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Left: KPI sections + pending queue */}
        <div className="space-y-6">
          <section>
            <SectionHeader title="Leads" href="/dashboard/leads" />
            <LeadsStats stats={leadStats} failed={leadStatsFailed} />
          </section>

          <section>
            <SectionHeader title="Pacientes" href="/dashboard/patients" />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              <StatTile
                label="Pacientes activos"
                value={patientStats ? patientStats.active : null}
                icon={UserCheck}
                tint="text-primary"
                failed={patientStatsFailed}
              />
              <StatTile
                label="Nuevos este mes"
                value={patientStats ? patientStats.newThisMonth : null}
                icon={UserPlus}
                tint="text-emerald-600 dark:text-emerald-400"
                failed={patientStatsFailed}
              />
              <StatTile
                label="Citas esta semana"
                value={weekCount}
                icon={CalendarDays}
                tint="text-sky-600 dark:text-sky-400"
                failed={weekFailed}
              />
            </div>
          </section>

          <PendingLeads leads={pending} state={pendingState} />
        </div>

        {/* Right: AI assistant (preview) */}
        <AssistantPanel />
      </div>
    </main>
  );
}
