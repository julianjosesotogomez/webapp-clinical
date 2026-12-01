import type { Gender } from "@/shared/clinical";

/** Mirrors the .NET PatientStatsDto — dashboard counters for the patients module. */
export interface PatientStats {
  total: number;
  active: number;
  newThisMonth: number;
}

/** Mirrors the .NET PatientDto (camelCase; birthDate is a yyyy-mm-dd string). */
export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  gender: Gender;
  idNumber: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  isActive: boolean;
  createdAt: string;
}

/** Mirrors the .NET MedicalRecordDto — the patient's permanent clinical history. */
export interface MedicalRecord {
  id: string;
  openedAt: string;
  personalHistory: string | null;
  familyHistory: string | null;
  allergies: string | null;
  currentMedications: string | null;
  generalNotes: string | null;
  updatedAt: string;
}

/** Mirrors the .NET PatientDetailDto — the patient plus its record and originating lead. */
export interface PatientDetail extends Patient {
  updatedAt: string;
  medicalRecord: MedicalRecord | null;
  /** The intake submission this patient was promoted from, when it still exists. */
  leadId: string | null;
}

/** Body of POST /api/v1/leads/{id}/activate. */
export interface PromoteLeadRequest {
  firstName: string;
  lastName: string;
  birthDate: string;
  gender: Gender;
  idNumber?: string;
  phone?: string;
  email?: string;
  address?: string;
  personalHistory?: string;
  familyHistory?: string;
  allergies?: string;
  currentMedications?: string;
  generalNotes?: string;
}

/** Body of PATCH /api/v1/patients/{id}/medical-record. Null clears the field. */
export interface UpdateMedicalRecordRequest {
  personalHistory: string | null;
  familyHistory: string | null;
  allergies: string | null;
  currentMedications: string | null;
  generalNotes: string | null;
}

/**
 * What the activation form needs from the lead it is promoting — a value object owned by this
 * module, so `patients` does not have to know the shape of a lead. The caller (the lead detail
 * page) maps its own data onto it.
 */
export interface LeadPrefill {
  leadId: string;
  firstName: string;
  lastName: string;
  birthDate: string | null;
  gender: Gender;
  idNumber: string | null;
  phone: string | null;
  email: string | null;
}
