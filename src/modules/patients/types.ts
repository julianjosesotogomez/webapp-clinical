import type { Gender } from "@/modules/leads/types";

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
