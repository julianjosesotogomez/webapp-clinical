/**
 * Vocabulary shared by every clinical feature.
 *
 * `Gender` mirrors the Postgres enum `clinical.patient_gender`, which `intake.submissions`
 * reuses so a lead maps 1:1 onto a patient — which is why it belongs here and not inside the
 * leads or patients module.
 */

export type Gender = "male" | "female" | "other" | "not_specified";

export const GENDER_LABELS: Record<Gender, string> = {
  male: "Masculino",
  female: "Femenino",
  other: "Otro",
  not_specified: "No especificado",
};

/** Every gender in the order the form should offer them. */
export const GENDERS = Object.keys(GENDER_LABELS) as Gender[];

export function genderLabel(gender: Gender | null | undefined): string {
  return gender ? GENDER_LABELS[gender] : "—";
}
