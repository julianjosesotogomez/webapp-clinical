import { describe, expect, it } from "vitest";

import {
  toUpdateRequest,
  updateMedicalRecordSchema,
} from "@/modules/patients/schemas/update-medical-record.schema";

describe("updateMedicalRecordSchema", () => {
  it("accepts an empty form — every field is optional", () => {
    expect(updateMedicalRecordSchema.safeParse({}).success).toBe(true);
  });

  it("accepts the five history fields", () => {
    const result = updateMedicalRecordSchema.safeParse({
      personalHistory: "Diabetes tipo 2",
      familyHistory: "",
      allergies: "Penicilina",
      currentMedications: "Metformina 850 mg",
      generalNotes: "Adherencia buena",
    });

    expect(result.success).toBe(true);
  });
});

describe("toUpdateRequest", () => {
  it("sends blank and whitespace-only fields as null so the API clears them", () => {
    expect(
      toUpdateRequest({
        personalHistory: "  Diabetes tipo 2 ",
        familyHistory: "   ",
        allergies: "",
        currentMedications: undefined,
        generalNotes: "Nota",
      }),
    ).toEqual({
      personalHistory: "Diabetes tipo 2",
      familyHistory: null,
      allergies: null,
      currentMedications: null,
      generalNotes: "Nota",
    });
  });
});
