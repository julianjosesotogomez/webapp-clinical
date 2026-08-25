import { describe, expect, it } from "vitest"

import {
  activatePatientSchema,
  cleanOptional,
} from "@/modules/patients/schemas/activate-patient.schema"
import { loginSchema } from "@/modules/auth/schemas/login.schema"

const validPatient = {
  firstName: "Ana",
  lastName: "Ríos",
  birthDate: "1984-03-02",
  gender: "female" as const,
  email: "",
}

describe("activatePatientSchema", () => {
  it("accepts a lead with only the required fields", () => {
    expect(activatePatientSchema.safeParse(validPatient).success).toBe(true)
  })

  it("requires a birth date — clinical.patients has it NOT NULL", () => {
    const result = activatePatientSchema.safeParse({
      ...validPatient,
      birthDate: "",
    })

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe(
      "La fecha de nacimiento es obligatoria.",
    )
  })

  it("treats an empty email as absent but rejects a malformed one", () => {
    expect(activatePatientSchema.safeParse(validPatient).success).toBe(true)

    const result = activatePatientSchema.safeParse({
      ...validPatient,
      email: "ana@",
    })
    expect(result.success).toBe(false)
  })

  it("only accepts the four genders of clinical.patient_gender", () => {
    for (const gender of ["male", "female", "other", "not_specified"]) {
      expect(
        activatePatientSchema.safeParse({ ...validPatient, gender }).success,
      ).toBe(true)
    }

    expect(
      activatePatientSchema.safeParse({ ...validPatient, gender: "unknown" })
        .success,
    ).toBe(false)
  })

  it("enforces the column lengths of the target tables", () => {
    expect(
      activatePatientSchema.safeParse({
        ...validPatient,
        idNumber: "1".repeat(31),
      }).success,
    ).toBe(false)

    expect(
      activatePatientSchema.safeParse({ ...validPatient, phone: "3".repeat(21) })
        .success,
    ).toBe(false)
  })
})

describe("cleanOptional", () => {
  it("drops blank and whitespace-only values so the API sees absence", () => {
    expect(cleanOptional("")).toBeUndefined()
    expect(cleanOptional("   ")).toBeUndefined()
    expect(cleanOptional(undefined)).toBeUndefined()
  })

  it("trims what it keeps", () => {
    expect(cleanOptional("  Alergia a la penicilina ")).toBe(
      "Alergia a la penicilina",
    )
  })
})

describe("loginSchema", () => {
  it("accepts a doctor's credentials", () => {
    expect(
      loginSchema.safeParse({ email: "doctor@medicoreai.com", password: "x" })
        .success,
    ).toBe(true)
  })

  it("reports missing and malformed input in Spanish", () => {
    const empty = loginSchema.safeParse({ email: "", password: "" })
    expect(empty.success).toBe(false)
    expect(empty.error?.issues.map((i) => i.message)).toContain(
      "El correo es obligatorio",
    )
    expect(empty.error?.issues.map((i) => i.message)).toContain(
      "La contraseña es obligatoria",
    )

    const malformed = loginSchema.safeParse({
      email: "doctor@",
      password: "x",
    })
    expect(malformed.error?.issues[0]?.message).toBe("Correo inválido")
  })
})
