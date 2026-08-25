import { apiFetch } from "@/shared/lib/api-client";
import type {
  Patient,
  PatientDetail,
  PromoteLeadRequest,
} from "@/modules/patients/types";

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

/** GET /api/v1/patients/{id} — the patient with its clinical history. Throws ApiError on 404. */
export function getPatient(patientId: string): Promise<PatientDetail> {
  return apiFetch<PatientDetail>(`/api/v1/patients/${patientId}`);
}
