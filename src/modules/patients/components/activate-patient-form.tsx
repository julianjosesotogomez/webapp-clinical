"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UserPlus } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { ApiError } from "@/shared/lib/api-client";
import { activatePatient } from "@/modules/patients/services/patients-client";
import type { Patient } from "@/modules/patients/types";
import type { Gender, LeadDetail } from "@/modules/leads/types";

const GENDER_LABELS: Record<Gender, string> = {
  male: "Masculino",
  female: "Femenino",
  other: "Otro",
  not_specified: "No especificado",
};

const schema = z.object({
  firstName: z.string().min(1, "Requerido").max(150),
  lastName: z.string().min(1, "Requerido").max(150),
  birthDate: z.string().min(1, "La fecha de nacimiento es obligatoria."),
  gender: z.enum(["male", "female", "other", "not_specified"]),
  idNumber: z.string().max(30).optional(),
  phone: z.string().max(20).optional(),
  email: z.union([z.literal(""), z.string().email("Correo inválido").max(255)]),
  address: z.string().optional(),
  personalHistory: z.string().optional(),
  familyHistory: z.string().optional(),
  allergies: z.string().optional(),
  currentMedications: z.string().optional(),
  generalNotes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const clean = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

export function ActivatePatientForm({
  lead,
  onActivated,
  onCancel,
}: {
  lead: LeadDetail;
  onActivated: (patient: Patient) => void;
  onCancel: () => void;
}) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: lead.firstName,
      lastName: lead.lastName,
      birthDate: lead.birthDate ?? "",
      gender: lead.gender,
      idNumber: lead.idNumber ?? "",
      phone: lead.phone ?? "",
      email: lead.email ?? "",
      address: "",
      personalHistory: "",
      familyHistory: "",
      allergies: "",
      currentMedications: "",
      generalNotes: "",
    },
  });

  async function onSubmit(values: FormValues) {
    setSubmitError(null);
    try {
      const patient = await activatePatient(lead.id, {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        birthDate: values.birthDate,
        gender: values.gender,
        idNumber: clean(values.idNumber),
        phone: clean(values.phone),
        email: clean(values.email),
        address: clean(values.address),
        personalHistory: clean(values.personalHistory),
        familyHistory: clean(values.familyHistory),
        allergies: clean(values.allergies),
        currentMedications: clean(values.currentMedications),
        generalNotes: clean(values.generalNotes),
      });
      onActivated(patient);
    } catch (error) {
      setSubmitError(
        error instanceof ApiError && error.status === 409
          ? "Este lead ya fue convertido en paciente."
          : "No pudimos activar al paciente. Intenta de nuevo.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <FieldSet>
        <FieldLegend variant="label">Datos del paciente</FieldLegend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!errors.firstName}>
            <FieldLabel htmlFor="firstName">Nombres</FieldLabel>
            <Input id="firstName" {...register("firstName")} />
            <FieldError errors={[errors.firstName]} />
          </Field>
          <Field data-invalid={!!errors.lastName}>
            <FieldLabel htmlFor="lastName">Apellidos</FieldLabel>
            <Input id="lastName" {...register("lastName")} />
            <FieldError errors={[errors.lastName]} />
          </Field>
          <Field data-invalid={!!errors.birthDate}>
            <FieldLabel htmlFor="birthDate">Fecha de nacimiento</FieldLabel>
            <Input id="birthDate" type="date" {...register("birthDate")} />
            <FieldError errors={[errors.birthDate]} />
          </Field>
          <Field data-invalid={!!errors.gender}>
            <FieldLabel htmlFor="gender">Género</FieldLabel>
            <Controller
              control={control}
              name="gender"
              render={({ field }) => (
                <Select value={field.value} onValueChange={(v) => field.onChange(v ?? "")}>
                  <SelectTrigger id="gender" className="h-8 w-full">
                    <SelectValue>
                      {(value: Gender) => GENDER_LABELS[value] ?? "Selecciona"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(GENDER_LABELS) as Gender[]).map((g) => (
                      <SelectItem key={g} value={g}>
                        {GENDER_LABELS[g]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={[errors.gender]} />
          </Field>
          <Field data-invalid={!!errors.idNumber}>
            <FieldLabel htmlFor="idNumber">Documento</FieldLabel>
            <Input id="idNumber" {...register("idNumber")} />
            <FieldError errors={[errors.idNumber]} />
          </Field>
          <Field data-invalid={!!errors.phone}>
            <FieldLabel htmlFor="phone">Teléfono</FieldLabel>
            <Input id="phone" {...register("phone")} />
            <FieldError errors={[errors.phone]} />
          </Field>
          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="email">Correo</FieldLabel>
            <Input id="email" type="email" {...register("email")} />
            <FieldError errors={[errors.email]} />
          </Field>
          <Field data-invalid={!!errors.address}>
            <FieldLabel htmlFor="address">Dirección</FieldLabel>
            <Input id="address" {...register("address")} />
            <FieldError errors={[errors.address]} />
          </Field>
        </div>
      </FieldSet>

      <FieldSet>
        <FieldLegend variant="label">Historia clínica</FieldLegend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="personalHistory">Antecedentes personales</FieldLabel>
            <Textarea id="personalHistory" {...register("personalHistory")} />
          </Field>
          <Field>
            <FieldLabel htmlFor="familyHistory">Antecedentes familiares</FieldLabel>
            <Textarea id="familyHistory" {...register("familyHistory")} />
          </Field>
          <Field>
            <FieldLabel htmlFor="allergies">Alergias</FieldLabel>
            <Textarea id="allergies" {...register("allergies")} />
          </Field>
          <Field>
            <FieldLabel htmlFor="currentMedications">Medicación actual</FieldLabel>
            <Textarea id="currentMedications" {...register("currentMedications")} />
          </Field>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="generalNotes">Notas generales</FieldLabel>
            <Textarea id="generalNotes" {...register("generalNotes")} />
          </Field>
        </div>
      </FieldSet>

      {submitError && (
        <p role="alert" className="text-sm text-destructive">
          {submitError}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting}>
          <UserPlus data-icon="inline-start" />
          {isSubmitting ? "Activando..." : "Crear paciente"}
        </Button>
        <Button type="button" variant="ghost" disabled={isSubmitting} onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
