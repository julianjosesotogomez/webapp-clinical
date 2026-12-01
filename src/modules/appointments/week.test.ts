import { describe, expect, it } from "vitest";

import { currentWeekRange } from "@/modules/appointments/week";

describe("currentWeekRange", () => {
  it("spans Monday 00:00 to Sunday 23:59:59.999 for a midweek date", () => {
    // 2026-08-26 is a Wednesday.
    const { from, to } = currentWeekRange(new Date("2026-08-26T14:30:00.000Z"));
    expect(from).toBe("2026-08-24T00:00:00.000Z"); // Monday
    expect(to).toBe("2026-08-30T23:59:59.999Z"); // Sunday
  });

  it("treats Sunday as the last day of the same week, not the first of the next", () => {
    // 2026-08-30 is a Sunday.
    const { from, to } = currentWeekRange(new Date("2026-08-30T09:00:00.000Z"));
    expect(from).toBe("2026-08-24T00:00:00.000Z");
    expect(to).toBe("2026-08-30T23:59:59.999Z");
  });

  it("treats Monday as the first day of its own week", () => {
    // 2026-08-24 is a Monday.
    const { from } = currentWeekRange(new Date("2026-08-24T00:00:00.000Z"));
    expect(from).toBe("2026-08-24T00:00:00.000Z");
  });
});
