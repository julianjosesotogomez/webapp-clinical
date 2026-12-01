"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  FileText,
  Mail,
  Pencil,
  Phone,
  Pill,
  StickyNote,
  Users,
} from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import { Textarea } from "@/shared/components/ui/textarea";
import { genderLabel } from "@/shared/clinical";
import { ageFromBirthDate, formatDate, formatDateTime } from "@/shared/format";
import { cn } from "@/shared/lib/utils";
import { apiErrorText } from "@/shared/lib/api-error-text";
import { updateMedicalRecord } from "@/modules/patients/services/patients-client";
import { MedicationFactsPanel } from "@/modules/patients/components/medication-facts-panel";
import type { MedicalRecord, PatientDetail } from "@/modules/patients/types";
import {
  toUpdateRequest,
  updateMedicalRecordSchema,
  type UpdateMedicalRecordFormValues,
} from "@/modules/patients/schemas/update-medical-record.schema";

const HISTORY_FIELDS = [
  {
    key: "personalHistory",
    label: "Antecedentes personales",
    icon: FileText,
    iconClass: "text-secondary",
  },
  {
    key: "familyHistory",
    label: "Antecedentes familiares",
    icon: Users,
    iconClass: "text-secondary",
  },
  {
    key: "allergies",
    label: "Alergias",
    icon: AlertTriangle,
    iconClass: "text-destructive",
  },
  {
    key: "currentMedications",
    label: "Medicación actual",
    icon: Pill,
    iconClass: "text-info",
  },
  {
    key: "generalNotes",
    label: "Notas generales",
    icon: StickyNote,
    iconClass: "text-secondary",
  },
] as const;

function initials(firstName: string, lastName: string): string {
  const first = firstName.trim().charAt(0);
  const last = lastName.trim().charAt(0);
  return `${first}${last}`.toUpperCase() || "?";
}

function valuesFrom(record: MedicalRecord | null): UpdateMedicalRecordFormValues {
  return {
    personalHistory: record?.personalHistory ?? "",
    familyHistory: record?.familyHistory ?? "",
    allergies: record?.allergies ?? "",
    currentMedications: record?.currentMedications ?? "",
    generalNotes: record?.generalNotes ?? "",
  };
}

function HistoryValue({ value }: { value: string | null | undefined }) {
  if (!value) {
    return <p className="text-sm text-muted-foreground italic">Sin registrar</p>;
  }
  return (
    <p className="text-sm leading-relaxed whitespace-pre-line text-foreground">{value}</p>
  );
}

export function PatientDetailView({
  patient,
  initialEditing = false,
  persist = true,
}: {
  patient: PatientDetail;
  /** Opens the history form immediately — used by the styleguide specimen. */
  initialEditing?: boolean;
  /** When false, Guardar does not call the API (styleguide preview). */
  persist?: boolean;
}) {
  const age = ageFromBirthDate(patient.birthDate);
  const [record, setRecord] = useState<MedicalRecord | null>(patient.medicalRecord);
  const [editing, setEditing] = useState(initialEditing);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<UpdateMedicalRecordFormValues>({
    resolver: zodResolver(updateMedicalRecordSchema),
    defaultValues: valuesFrom(patient.medicalRecord),
  });

  function startEditing() {
    reset(valuesFrom(record));
    setSubmitError(null);
    setEditing(true);
  }

  function cancelEditing() {
    setSubmitError(null);
    setEditing(false);
  }

  async function onSubmit(values: UpdateMedicalRecordFormValues) {
    setSubmitError(null);
    const request = toUpdateRequest(values);

    if (!persist) {
      setEditing(false);
      return;
    }

    try {
      const updated = await updateMedicalRecord(patient.id, request);
      setRecord(updated);
      setEditing(false);
    } catch (error) {
      setSubmitError(
        apiErrorText(error, "No pudimos guardar la historia clínica. Intenta de nuevo.")
          .message,
      );
    }
  }

  const ageGender = [age !== null ? `${age} años` : formatDate(patient.birthDate), genderLabel(patient.gender)]
    .filter(Boolean)
    .join(" · ");

  const docLine = [patient.idNumber, patient.address].filter(Boolean).join(" · ");

  return (
    <div className="flex w-full flex-col gap-5">
      <Card className="overflow-hidden rounded-xl">
        <div className="flex flex-wrap items-center gap-4 p-5">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-secondary/15 text-lg font-semibold text-secondary">
            {initials(patient.firstName, patient.lastName)}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-semibold tracking-tight">
              {patient.firstName} {patient.lastName}
            </h1>
            <div className="mt-1.5 flex flex-wrap gap-x-3.5 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5" />
                {ageGender}
              </span>
              {patient.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="size-3.5" />
                  {patient.email}
                </span>
              )}
              {patient.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="size-3.5" />
                  {patient.phone}
                </span>
              )}
            </div>
          </div>
          <div className="ml-auto flex flex-col items-end gap-2.5">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium",
                patient.isActive
                  ? "bg-success/15 text-success"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {patient.isActive && <span className="size-1.5 rounded-full bg-success" />}
              {patient.isActive ? "Paciente activo" : "Paciente inactivo"}
            </span>
            {docLine && (
              <span className="text-xs text-muted-foreground">
                {patient.idNumber ? `Doc. ${patient.idNumber}` : null}
                {patient.idNumber && patient.address ? " · " : null}
                {patient.address}
              </span>
            )}
            {patient.leadId && (
              <Link
                href={`/dashboard/leads/${patient.leadId}`}
                className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
              >
                Ver el lead de origen
                <ArrowUpRight className="size-3.5" />
              </Link>
            )}
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden rounded-xl">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-border px-5 py-4">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-secondary">
            <FileText className="size-4" />
          </span>
          <h2 className="text-sm font-semibold tracking-tight">Historia clínica</h2>
          <span className="ml-auto text-xs text-muted-foreground">
            {record
              ? `Abierta ${formatDate(record.openedAt)} · Actualizada ${formatDateTime(record.updatedAt)}`
              : "Sin historia registrada"}
          </span>
          {!editing && (
            <Button type="button" variant="outline" size="sm" onClick={startEditing}>
              <Pencil data-icon="inline-start" />
              Editar
            </Button>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleSubmit(onSubmit)} className="px-5 pb-5">
            {HISTORY_FIELDS.map((field) => {
              const Icon = field.icon;
              return (
                <div
                  key={field.key}
                  className="grid grid-cols-1 gap-2 border-b border-border py-4 last:border-b-0 md:grid-cols-[210px_1fr] md:gap-5"
                >
                  <div className="flex items-start gap-2 text-sm font-medium">
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted",
                        field.iconClass,
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    {field.label}
                  </div>
                  <Field>
                    <FieldLabel htmlFor={field.key} className="sr-only">
                      {field.label}
                    </FieldLabel>
                    <Textarea
                      id={field.key}
                      rows={3}
                      {...register(field.key)}
                    />
                  </Field>
                </div>
              );
            })}

            {submitError && (
              <p role="alert" className="pt-3 text-sm text-destructive">
                {submitError}
              </p>
            )}

            <div className="flex gap-2 pt-4">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Guardando..." : "Guardar"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={isSubmitting}
                onClick={cancelEditing}
              >
                Cancelar
              </Button>
            </div>
          </form>
        ) : (
          <div className="px-5 pb-2">
            {HISTORY_FIELDS.map((field) => {
              const Icon = field.icon;
              return (
                <div
                  key={field.key}
                  className="grid grid-cols-1 gap-2 border-b border-border py-4 last:border-b-0 md:grid-cols-[210px_1fr] md:gap-5"
                >
                  <div className="flex items-start gap-2 text-sm font-medium">
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted",
                        field.iconClass,
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    {field.label}
                  </div>
                  <HistoryValue value={record?.[field.key]} />
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* clinical-ml's proposals from the history; not in the styleguide preview (no API). */}
      {persist && <MedicationFactsPanel patientId={patient.id} record={record} />}
    </div>
  );
}
