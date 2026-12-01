import type {
  ClinicalFact,
  FactField,
  FactReviewDecision,
  ReviewFactRequest,
} from "@/modules/patients/facts-types";
import type { MedicalRecord } from "@/modules/patients/types";

/** Each fact field → its label and the MedicalRecord property its text lives in. */
export const FACT_FIELDS: Record<FactField, { label: string; key: keyof MedicalRecord }> = {
  personal_history: { label: "Antecedentes personales", key: "personalHistory" },
  family_history: { label: "Antecedentes familiares", key: "familyHistory" },
  allergies: { label: "Alergias", key: "allergies" },
  current_medications: { label: "Medicación actual", key: "currentMedications" },
  general_notes: { label: "Notas generales", key: "generalNotes" },
};

const FAMILY: Record<string, string> = {
  mother: "madre",
  father: "padre",
  sibling: "hermano(a)",
  child: "hijo(a)",
  grandparent: "abuelo(a)",
  uncle_aunt: "tío(a)",
  cousin: "primo(a)",
  other: "otro familiar",
};

/** What ConText said about the mention, as short Spanish tags (none for a plain current one). */
export function contextTags(fact: ClinicalFact): string[] {
  const tags: string[] = [];
  if (fact.assertion === "negated") tags.push("Negado");
  if (fact.assertion === "ruled_out") tags.push("Descartado");
  if (fact.assertion === "probable") tags.push("En estudio");
  if (fact.assertion === "hypothetical") tags.push("Hipotético");
  if (fact.temporality === "historical") tags.push("Antecedente");
  if (fact.subject === "family") {
    tags.push(`Familiar${fact.familyMember ? `: ${FAMILY[fact.familyMember] ?? fact.familyMember}` : ""}`);
  }
  if (fact.type === "allergy") tags.push("Alergia");
  return tags;
}

/** The lexicon name in the reason («AMOXICILINA»), or the written text when there is none. */
export function medicineName(fact: ClinicalFact): string {
  return /«([^»]+)»/.exec(fact.reason)?.[1] ?? fact.evidence.text;
}

/** The code, or what the model could not decide. */
export function codeText(fact: ClinicalFact): string {
  if (fact.codeStatus === "resolved" && fact.code) return fact.code;
  if (fact.codeStatus === "ambiguous") return `Ambiguo: ${fact.candidateCodes.join(" · ")}`;
  return "Sin código";
}

export interface EvidenceSnippet {
  before: string;
  mention: string;
  after: string;
  /** False when the field's text changed since the analysis: only the mention is shown. */
  inContext: boolean;
}

/** The mention with a little of the text around it, if the offsets still point at it. */
export function evidenceSnippet(fieldText: string | null | undefined, fact: ClinicalFact, around = 50): EvidenceSnippet {
  const { text, start, end } = fact.evidence;
  if (!fieldText || fieldText.slice(start, end) !== text) {
    return { before: "", mention: text, after: "", inContext: false };
  }
  const from = Math.max(0, start - around);
  const to = Math.min(fieldText.length, end + around);
  return {
    before: (from > 0 ? "…" : "") + fieldText.slice(from, start),
    mention: text,
    after: fieldText.slice(end, to) + (to < fieldText.length ? "…" : ""),
    inContext: true,
  };
}

const ATC = /^[A-Z]([0-9]{2}([A-Z]([A-Z]([0-9]{2})?)?)?)?$/;

/** The review the API will accept (same rules as the table), or the reason it will not. */
export function buildReview(
  decision: FactReviewDecision,
  code: string,
  notes: string,
): { request: ReviewFactRequest } | { error: string } {
  const cleanNotes = notes.trim();
  const cleanCode = code.trim().toUpperCase();
  if (decision === "rejected" && !cleanNotes) {
    return { error: "Escribe por qué rechazas este hecho." };
  }
  if (decision === "corrected" && !ATC.test(cleanCode)) {
    return { error: "Escribe un código ATC válido (p. ej. J01CA04)." };
  }
  return {
    request: {
      decision,
      correctedCode: decision === "corrected" ? cleanCode : undefined,
      doctorNotes: cleanNotes || undefined,
    },
  };
}
