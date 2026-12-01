import { z } from "zod";

import { cleanOptional } from "@/modules/patients/schemas/activate-patient.schema";
import type { UpdateMedicalRecordRequest } from "@/modules/patients/types";

/**
 * Shape of the "edit this patient's medical record" form.
 *
 * Mirrors UpdateMedicalRecordRequestDto on the .NET side. All five fields are
 * optional free text; blank values are sent as null so the API clears them.
 */
export const updateMedicalRecordSchema = z.object({
  personalHistory: z.string().optional(),
  familyHistory: z.string().optional(),
  allergies: z.string().optional(),
  currentMedications: z.string().optional(),
  generalNotes: z.string().optional(),
});

export type UpdateMedicalRecordFormValues = z.infer<
  typeof updateMedicalRecordSchema
>;

/** Trims each field; blank (or whitespace-only) becomes null for the PATCH body. */
export function toUpdateRequest(
  values: UpdateMedicalRecordFormValues,
): UpdateMedicalRecordRequest {
  return {
    personalHistory: cleanOptional(values.personalHistory) ?? null,
    familyHistory: cleanOptional(values.familyHistory) ?? null,
    allergies: cleanOptional(values.allergies) ?? null,
    currentMedications: cleanOptional(values.currentMedications) ?? null,
    generalNotes: cleanOptional(values.generalNotes) ?? null,
  };
}
