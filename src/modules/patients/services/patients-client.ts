import { apiFetch } from "@/shared/lib/api-client";
import type { Patient, PromoteLeadRequest } from "@/modules/patients/types";

/**
 * POST /api/v1/leads/{id}/activate — promotes a lead into a patient (creates the
 * patient + opening medical record). Throws ApiError on 409 (already converted).
 */
export function activatePatient(
  leadId: string,
  request: PromoteLeadRequest,
): Promise<Patient> {
  return apiFetch<Patient>(`/api/v1/leads/${leadId}/activate`, {
    method: "POST",
    body: JSON.stringify(request),
  });
}

/** GET /api/v1/patients — all patients, newest first. */
export function getPatients(): Promise<Patient[]> {
  return apiFetch<Patient[]>("/api/v1/patients");
}
