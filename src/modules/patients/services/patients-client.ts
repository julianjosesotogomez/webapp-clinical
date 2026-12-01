import { apiFetch } from "@/shared/lib/api-client";
import type {
  Patient,
  PatientDetail,
  PatientStats,
  PromoteLeadRequest,
  MedicalRecord,
  UpdateMedicalRecordRequest,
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

/** GET /api/v1/patients/stats — dashboard counters (total / active / new this month). */
export function getPatientStats(): Promise<PatientStats> {
  return apiFetch<PatientStats>("/api/v1/patients/stats");
}

/** GET /api/v1/patients — all patients, newest first. */
export function getPatients(): Promise<Patient[]> {
  return apiFetch<Patient[]>("/api/v1/patients");
}

/** GET /api/v1/patients/{id} — the patient with its clinical history. Throws ApiError on 404. */
export function getPatient(patientId: string): Promise<PatientDetail> {
  return apiFetch<PatientDetail>(`/api/v1/patients/${patientId}`);
}

/**
 * PATCH /api/v1/patients/{id}/medical-record — replaces the five free-text history
 * fields. Throws ApiError on 404.
 */
export function updateMedicalRecord(
  patientId: string,
  request: UpdateMedicalRecordRequest,
): Promise<MedicalRecord> {
  return apiFetch<MedicalRecord>(`/api/v1/patients/${patientId}/medical-record`, {
    method: "PATCH",
    body: JSON.stringify(request),
  });
}
