import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { genderLabel } from "@/shared/clinical";
import { ageFromBirthDate, formatDate, formatDateTime } from "@/shared/format";
import type { PatientDetail } from "@/modules/patients/types";

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm text-foreground">{value || "—"}</span>
    </div>
  );
}

/** A block of the medical record. Absent history reads as "not recorded", never as blank. */
function HistoryEntry({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </span>
      {value ? (
        <p className="text-sm leading-relaxed whitespace-pre-line text-foreground">{value}</p>
      ) : (
        <p className="text-sm text-muted-foreground italic">Sin registrar</p>
      )}
    </div>
  );
}

export function PatientDetailView({ patient }: { patient: PatientDetail }) {
  const age = ageFromBirthDate(patient.birthDate);
  const record = patient.medicalRecord;

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <CardTitle className="text-xl">
              {patient.firstName} {patient.lastName}
            </CardTitle>
            <Badge variant={patient.isActive ? "default" : "outline"}>
              {patient.isActive ? "Activo" : "Inactivo"}
            </Badge>
          </div>

          {patient.leadId && (
            <Link
              href={`/dashboard/leads/${patient.leadId}`}
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
            >
              Ver el lead de origen
              <ArrowUpRight className="size-4" />
            </Link>
          )}
        </CardHeader>

        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          <Field label="Documento" value={patient.idNumber} />
          <Field label="Género" value={genderLabel(patient.gender)} />
          <Field
            label="Fecha de nacimiento"
            value={
              age === null
                ? formatDate(patient.birthDate)
                : `${formatDate(patient.birthDate)} · ${age} años`
            }
          />
          <Field label="Teléfono" value={patient.phone} />
          <Field label="Correo" value={patient.email} />
          <Field label="Dirección" value={patient.address} />
          <Field label="Paciente desde" value={formatDate(patient.createdAt)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="size-4 text-muted-foreground" />
            Historia clínica
          </CardTitle>
        </CardHeader>

        <CardContent>
          {record ? (
            <div className="flex flex-col gap-5">
              <HistoryEntry label="Antecedentes personales" value={record.personalHistory} />
              <HistoryEntry label="Antecedentes familiares" value={record.familyHistory} />
              <HistoryEntry label="Alergias" value={record.allergies} />
              <HistoryEntry label="Medicación actual" value={record.currentMedications} />
              <HistoryEntry label="Notas generales" value={record.generalNotes} />

              <p className="border-t border-border pt-4 text-xs text-muted-foreground">
                Abierta el {formatDate(record.openedAt)} · última actualización{" "}
                {formatDateTime(record.updatedAt)}
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Este paciente no tiene historia clínica registrada.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
