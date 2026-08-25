"use client";

import { useState } from "react";
import { CircleCheck, UserPlus } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { LeadStatusBadge } from "@/modules/leads/components/lead-status-badge";
import { QuestionnaireAnswers } from "@/modules/leads/components/questionnaire-answers";
import { AgentResultCard } from "@/modules/leads/components/agent-result-card";
import { ReviewPanel } from "@/modules/leads/components/review-panel";
import { ActivatePatientForm } from "@/modules/patients/components/activate-patient-form";
import { genderLabel } from "@/shared/clinical";
import type { LeadDetail, MedicalPlan } from "@/modules/leads/types";

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm text-foreground">{value || "—"}</span>
    </div>
  );
}

export function LeadDetailView({
  lead,
  plans,
  onReviewed,
  onActivated,
}: {
  lead: LeadDetail;
  plans: MedicalPlan[];
  onReviewed: (updated: LeadDetail) => void;
  onActivated: () => void;
}) {
  const latest = lead.agentResults[0] ?? null;
  const [activating, setActivating] = useState(false);

  const isConverted = lead.status === "converted";
  // The doctor promotes after validating a plan (approve / edit).
  const canActivate =
    !isConverted && (latest?.reviewStatus === "approved" || latest?.reviewStatus === "edited");

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">
                  {lead.firstName} {lead.lastName}
                </CardTitle>
                <LeadStatusBadge status={lead.status} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                <Detail label="Correo" value={lead.email} />
                <Detail label="Teléfono" value={lead.phone} />
                <Detail label="Documento" value={lead.idNumber} />
                <Detail label="Género" value={genderLabel(lead.gender)} />
                <Detail label="Fecha de nacimiento" value={lead.birthDate} />
                <Detail label="Ciudad" value={lead.city} />
                <Detail label="Fuente" value={lead.source} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cuestionario</CardTitle>
            </CardHeader>
            <CardContent>
              <QuestionnaireAnswers responses={lead.questionnaireResponses} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Sugerencia del agente</CardTitle>
            </CardHeader>
            <CardContent>
              {latest ? (
                <AgentResultCard result={latest} />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Este lead aún no tiene una sugerencia del agente.
                </p>
              )}
            </CardContent>
          </Card>

          {latest && (
            <Card>
              <CardHeader>
                <CardTitle>Decisión del médico</CardTitle>
              </CardHeader>
              <CardContent>
                <ReviewPanel
                  leadId={lead.id}
                  result={latest}
                  plans={plans}
                  onReviewed={onReviewed}
                />
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Paciente</CardTitle>
            </CardHeader>
            <CardContent>
              {isConverted ? (
                <p className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
                  <CircleCheck className="size-4" />
                  Este lead ya es un paciente.
                </p>
              ) : canActivate ? (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    El plan fue validado. Actívalo como paciente para abrir su historia clínica.
                  </p>
                  <Button size="sm" onClick={() => setActivating(true)} disabled={activating}>
                    <UserPlus data-icon="inline-start" />
                    Activar como paciente
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Valida un plan (aprobar o editar) para poder activar al paciente.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {activating && !isConverted && (
        <Card>
          <CardHeader>
            <CardTitle>Activar como paciente</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivatePatientForm
              lead={{
                leadId: lead.id,
                firstName: lead.firstName,
                lastName: lead.lastName,
                birthDate: lead.birthDate,
                gender: lead.gender,
                idNumber: lead.idNumber,
                phone: lead.phone,
                email: lead.email,
              }}
              onActivated={() => {
                setActivating(false);
                onActivated();
              }}
              onCancel={() => setActivating(false)}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
