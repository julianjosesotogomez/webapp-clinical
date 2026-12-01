import { describe, expect, it } from "vitest";

import {
  buildReview,
  codeText,
  contextTags,
  evidenceSnippet,
  medicineName,
} from "@/modules/patients/facts";
import type { ClinicalFact } from "@/modules/patients/facts-types";

// Invented text: never real clinical notes in tests.
const TEXT = "Madre con diabetes en manejo con metformina 850 mg cada 12 horas. Niega alergias.";

function fact(overrides: Partial<ClinicalFact> = {}): ClinicalFact {
  const start = TEXT.indexOf("metformina");
  return {
    type: "medication",
    code: "A10BA02",
    codingSystem: "atc",
    codeStatus: "resolved",
    candidateCodes: [],
    assertion: "confirmed",
    subject: "family",
    familyMember: "mother",
    temporality: "current",
    medication: null,
    confidence: 0.9,
    evidence: { text: "metformina", start, end: start + "metformina".length },
    reason: "léxico lexico-x: genérico «METFORMINA» → A10BA02",
    ...overrides,
  };
}

describe("fact display", () => {
  it("highlights the mention inside its field's text", () => {
    const snippet = evidenceSnippet(TEXT, fact(), 10);
    expect(snippet.inContext).toBe(true);
    expect(snippet.mention).toBe("metformina");
    expect(snippet.before).toBe("…anejo con "); // 10 characters before, cut at the start
    expect(snippet.after).toBe(" 850 mg ca…");
  });

  it("shows only the mention when the text changed since the analysis", () => {
    const snippet = evidenceSnippet("Otro texto", fact());
    expect(snippet).toEqual({ before: "", mention: "metformina", after: "", inContext: false });
  });

  it("names the medicine, its code and its context", () => {
    expect(medicineName(fact())).toBe("METFORMINA");
    expect(codeText(fact())).toBe("A10BA02");
    expect(codeText(fact({ code: null, codeStatus: "ambiguous", candidateCodes: ["P01AB01", "J01XD01"] })))
      .toBe("Ambiguo: P01AB01 · J01XD01");
    expect(contextTags(fact())).toEqual(["Familiar: madre"]);
    expect(contextTags(fact({ subject: "patient", familyMember: null, assertion: "negated" }))).toEqual(["Negado"]);
  });
});

describe("buildReview", () => {
  it("follows the table's rules", () => {
    expect(buildReview("accepted", "", "")).toEqual({
      request: { decision: "accepted", correctedCode: undefined, doctorNotes: undefined },
    });
    expect(buildReview("corrected", " j01cr02 ", "")).toEqual({
      request: { decision: "corrected", correctedCode: "J01CR02", doctorNotes: undefined },
    });
    expect("error" in buildReview("corrected", "amoxicilina", "")).toBe(true);
    expect("error" in buildReview("rejected", "", "  ")).toBe(true);
    expect(buildReview("rejected", "ignored", "No es un medicamento")).toEqual({
      request: { decision: "rejected", correctedCode: undefined, doctorNotes: "No es un medicamento" },
    });
  });
});
