import { z } from "zod";

/**
 * Shape of the "activate this lead as a patient" form.
 *
 * Mirrors PromoteLeadRequestDto on the .NET side; the max lengths match the
 * columns of `clinical.patients` and `clinical.medical_records`. Optional
 * fields arrive from react-hook-form as "" and are dropped by `cleanOptional`
 * before hitting the API, which expects absence rather than an empty string.
 */
export const activatePatientSchema = z.object({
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

export type ActivatePatientFormValues = z.infer<typeof activatePatientSchema>;

/** Trims an optional text field; blank (or whitespace-only) becomes absent. */
export function cleanOptional(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}
