"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { ApiError } from "@/shared/lib/api-client";
import { apiErrorText } from "@/shared/lib/api-error-text";
import { getPatient } from "@/modules/patients/services/patients-client";
import { PatientDetailView } from "@/modules/patients/components/patient-detail";
import type { PatientDetail } from "@/modules/patients/types";

type ViewState = "loading" | "error" | "notfound" | "ready";

export default function PatientDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [state, setState] = useState<ViewState>("loading");
  const [patient, setPatient] = useState<PatientDetail | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    getPatient(id)
      .then((result) => {
        if (active) {
          setPatient(result);
          setState("ready");
        }
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        if (error instanceof ApiError && error.status === 404) {
          setState("notfound");
          return;
        }
        setErrorText(apiErrorText(error, "No pudimos cargar el paciente.").message);
        setState("error");
      });
    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 p-6">
      <Link
        href="/dashboard/patients"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← Volver a pacientes
      </Link>

      <div className="mt-4">
        {state === "loading" && (
          <div className="space-y-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        )}

        {state === "notfound" && (
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No encontramos este paciente.
            </p>
          </div>
        )}

        {state === "error" && (
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">{errorText}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => {
                setState("loading");
                setErrorText(null);
                setReloadKey((key) => key + 1);
              }}
            >
              Reintentar
            </Button>
          </div>
        )}

        {state === "ready" && patient && <PatientDetailView patient={patient} />}
      </div>
    </main>
  );
}
