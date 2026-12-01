/**
 * The facts clinical-ml (the platform's own model) proposes from a medical record, as the .NET
 * API returns them (GET/POST /api/v1/patients/{id}/medical-record/facts). `fact` is the
 * ClinicalFact exactly as clinical-ml's /api/v1/extract produced it.
 */

export type FactNer = "reglas" | "crf";

export type FactReviewStatus = "pending" | "accepted" | "corrected" | "rejected";

export type FactField =
  | "personal_history"
  | "family_history"
  | "allergies"
  | "current_medications"
  | "general_notes";

export interface Evidence {
  text: string;
  /** Character offsets in the field's text, end exclusive. */
  start: number;
  end: number;
}

export interface FactAttribute {
  value: string;
  evidence: Evidence;
}

export interface ClinicalFact {
  type: "diagnosis" | "symptom" | "medication" | "allergy" | "procedure";
  code: string | null;
  codingSystem: "cie10" | "atc" | "cum" | null;
  codeStatus: "resolved" | "ambiguous" | "unresolved";
  candidateCodes: string[];
  assertion: "confirmed" | "probable" | "ruled_out" | "negated" | "hypothetical";
  subject: "patient" | "family";
  familyMember: string | null;
  temporality: "current" | "historical";
  medication: {
    dose: FactAttribute | null;
    route: FactAttribute | null;
    frequency: FactAttribute | null;
  } | null;
  confidence: number;
  evidence: Evidence;
  reason: string;
}

export interface MedicalRecordFact {
  id: string;
  field: FactField;
  fact: ClinicalFact;
  reviewStatus: FactReviewStatus;
  correctedCode: string | null;
  doctorNotes: string | null;
  reviewedAt: string | null;
}

export interface MedicalRecordFacts {
  /** Null when the record was never analysed (or the last analysis found nothing). */
  batchId: string | null;
  ner: FactNer | null;
  pipelineVersion: string | null;
  createdAt: string | null;
  facts: MedicalRecordFact[];
}

export type FactReviewDecision = Exclude<FactReviewStatus, "pending">;

export interface ReviewFactRequest {
  decision: FactReviewDecision;
  correctedCode?: string;
  doctorNotes?: string;
}
