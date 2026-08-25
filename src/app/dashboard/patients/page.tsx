"use client";

import { useEffect, useState } from "react";

import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { getPatients } from "@/modules/patients/services/patients-client";
import { PatientsTable } from "@/modules/patients/components/patients-table";
import type { Patient } from "@/modules/patients/types";

type ViewState = "loading" | "error" | "ready";

export default function PatientsPage() {
  const [state, setState] = useState<ViewState>("loading");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    getPatients()
      .then((result) => {
        if (active) {
          setPatients(result);
          setState("ready");
        }
      })
      .catch(() => {
        if (active) {
          setState("error");
        }
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">Pacientes</h1>
        <p className="text-sm text-muted-foreground">
          Leads que ya fueron activados como pacientes.
        </p>
      </div>

      {state === "loading" && (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      )}

      {state === "error" && (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No pudimos cargar los pacientes.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => {
              setState("loading");
              setReloadKey((key) => key + 1);
            }}
          >
            Reintentar
          </Button>
        </div>
      )}

      {state === "ready" && patients.length === 0 && (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Aún no hay pacientes. Activa un lead con un plan validado.
          </p>
        </div>
      )}

      {state === "ready" && patients.length > 0 && (
        <PatientsTable patients={patients} />
      )}
    </main>
  );
}
