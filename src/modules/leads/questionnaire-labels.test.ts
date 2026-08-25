import { describe, expect, it } from "vitest"

import { formatAnswers } from "@/modules/leads/questionnaire-labels"
import { categoryLabel } from "@/modules/leads/plan-labels"

describe("formatAnswers", () => {
  it("resolves the question label and the option label", () => {
    expect(formatAnswers({ renal_warning: "si" })).toEqual([
      { label: "Alarma renal (oliguria, edema severo o disnea)", value: "Sí" },
    ])
  })

  it("joins a multi-select into one readable line", () => {
    const [answer] = formatAnswers({
      red_flags: ["dolor_pecho", "ictericia"],
    })

    expect(answer.value).toBe(
      "Dolor intenso en el pecho, Color amarillo en piel u ojos con malestar",
    )
  })

  it("passes through free-text and numeric answers", () => {
    expect(formatAnswers({ weight_kg: 82 })).toEqual([
      { label: "Peso (kg)", value: "82" },
    ])
  })

  it("falls back to the raw key when Python adds a question we do not know", () => {
    // questionnaire-labels.ts mirrors leads-clinical-ai/app/agent/questionnaire.py
    // by hand, so an unmapped key must degrade instead of rendering blank.
    expect(formatAnswers({ sleep_hours: "6" })).toEqual([
      { label: "sleep_hours", value: "6" },
    ])
  })

  it("falls back to the raw value when an option is unmapped", () => {
    const [answer] = formatAnswers({ renal_warning: "tal_vez" })
    expect(answer.value).toBe("tal_vez")
  })

  it("keeps the order of the answers object", () => {
    const labels = formatAnswers({ age: 41, weight_kg: 82, height_cm: 175 }).map(
      (a) => a.label,
    )
    expect(labels).toEqual(["Edad", "Peso (kg)", "Estatura (cm)"])
  })
})

describe("categoryLabel", () => {
  it("translates a plan category", () => {
    expect(categoryLabel("weight_control")).toBe("Control de peso")
    expect(categoryLabel("hormonal_health")).toBe("Salud hormonal")
  })

  it("renders a dash when the lead has no plan", () => {
    expect(categoryLabel(null)).toBe("—")
  })
})
