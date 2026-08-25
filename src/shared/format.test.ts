import { describe, expect, it, vi } from "vitest"

import { ageFromBirthDate, formatDate, formatDateTime } from "@/shared/format"
import { genderLabel } from "@/shared/clinical"
import { apiErrorText } from "@/shared/lib/api-error-text"
import { ApiError, NETWORK_STATUS, TIMEOUT_STATUS } from "@/shared/lib/api-client"

describe("date formatting", () => {
  it("renders a date the way the clinic reads it", () => {
    // es-CO short months are lowercase and abbreviated; the exact glyphs are the runtime's.
    expect(formatDate("2026-08-25T15:30:00Z")).toMatch(/2026/)
    expect(formatDate("2026-08-25T15:30:00Z")).toMatch(/25/)
  })

  it("includes the time of day only for formatDateTime", () => {
    const withTime = formatDateTime("2026-08-25T15:30:00Z")
    expect(withTime).toMatch(/\d{1,2}:\d{2}/)
    expect(formatDate("2026-08-25T15:30:00Z")).not.toMatch(/\d{1,2}:\d{2}/)
  })

  it("renders a dash instead of 'Invalid Date' for missing or broken input", () => {
    expect(formatDate(null)).toBe("—")
    expect(formatDate(undefined)).toBe("—")
    expect(formatDate("")).toBe("—")
    expect(formatDate("no es una fecha")).toBe("—")
    expect(formatDateTime("no es una fecha")).toBe("—")
  })
})

describe("ageFromBirthDate", () => {
  it("counts whole years, not calendar years", () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-03-01T12:00:00Z"))
    try {
      // Birthday is tomorrow → still 41, not 42.
      expect(ageFromBirthDate("1984-03-02")).toBe(41)
      expect(ageFromBirthDate("1984-03-01")).toBe(42)
      expect(ageFromBirthDate("1984-02-28")).toBe(42)
    } finally {
      vi.useRealTimers()
    }
  })

  it("returns null when there is nothing to compute from", () => {
    expect(ageFromBirthDate(null)).toBeNull()
    expect(ageFromBirthDate("")).toBeNull()
    expect(ageFromBirthDate("no es una fecha")).toBeNull()
  })
})

describe("genderLabel", () => {
  it("translates every value of clinical.patient_gender", () => {
    expect(genderLabel("male")).toBe("Masculino")
    expect(genderLabel("female")).toBe("Femenino")
    expect(genderLabel("other")).toBe("Otro")
    expect(genderLabel("not_specified")).toBe("No especificado")
  })

  it("renders a dash when there is no value", () => {
    expect(genderLabel(null)).toBe("—")
  })
})

describe("apiErrorText", () => {
  it("prefers the backend's own explanation", () => {
    const error = new ApiError(400, "Request failed (400).", "finalPlanId es obligatorio.")
    expect(apiErrorText(error).message).toBe("finalPlanId es obligatorio.")
  })

  it("falls back to a message per status when the body said nothing", () => {
    expect(apiErrorText(new ApiError(409, "x")).message).toContain("ya fue procesado")
    expect(apiErrorText(new ApiError(403, "x")).message).toContain("permiso")
  })

  it("marks transport failures as worth retrying and rejections as not", () => {
    expect(apiErrorText(new ApiError(TIMEOUT_STATUS, "x")).retryable).toBe(true)
    expect(apiErrorText(new ApiError(NETWORK_STATUS, "x")).retryable).toBe(true)
    expect(apiErrorText(new ApiError(429, "x")).retryable).toBe(true)
    expect(apiErrorText(new ApiError(403, "x")).retryable).toBe(false)
    expect(apiErrorText(new ApiError(409, "x")).retryable).toBe(false)
  })

  it("treats any 5xx as a temporary outage", () => {
    const text = apiErrorText(new ApiError(502, "x"))
    expect(text.retryable).toBe(true)
    expect(text.message).toContain("no está disponible")
  })

  it("uses the caller's fallback for something that is not an ApiError", () => {
    expect(apiErrorText(new TypeError("boom"), "No pudimos guardar.").message).toBe(
      "No pudimos guardar.",
    )
  })
})
