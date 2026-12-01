import { apiFetch } from "@/shared/lib/api-client";
import type {
  FactNer,
  MedicalRecordFact,
  MedicalRecordFacts,
  ReviewFactRequest,
} from "@/modules/patients/facts-types";

/** An analysis calls clinical-ml once per history field: give it more than the default 15 s. */
const EXTRACT_TIMEOUT_MS = 120_000;

/**
 * POST /api/v1/patients/{id}/medical-record/facts — analyses the medical record with clinical-ml
 * and stores the proposals as a new batch. Throws ApiError: 404 (no record), 503 (clinical-ml not
 * available, with the reason in `detail`).
 */
export function extractFacts(patientId: string, ner: FactNer = "reglas"): Promise<MedicalRecordFacts> {
  return apiFetch<MedicalRecordFacts>(
    `/api/v1/patients/${patientId}/medical-record/facts`,
    { method: "POST", body: JSON.stringify({ ner }) },
    { timeoutMs: EXTRACT_TIMEOUT_MS },
  );
}

/** GET /api/v1/patients/{id}/medical-record/facts — the latest analysis (empty if none). */
export function getFacts(patientId: string): Promise<MedicalRecordFacts> {
  return apiFetch<MedicalRecordFacts>(`/api/v1/patients/${patientId}/medical-record/facts`);
}

/**
 * PATCH /api/v1/patients/{id}/medical-record/facts/{factId}/review — accept, correct (ATC code)
 * or reject (note). Throws ApiError 409 when the fact was already reviewed.
 */
export function reviewFact(
  patientId: string,
  factId: string,
  request: ReviewFactRequest,
): Promise<MedicalRecordFact> {
  return apiFetch<MedicalRecordFact>(
    `/api/v1/patients/${patientId}/medical-record/facts/${factId}/review`,
    { method: "PATCH", body: JSON.stringify(request) },
  );
}
