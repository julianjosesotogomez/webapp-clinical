/**
 * One place for the locale. The platform is Colombian (`es-CO`, America/Bogota), so dates read
 * the same wherever they appear — the leads table, the patients table, a medical record.
 */

const dateFormatter = new Intl.DateTimeFormat("es-CO", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("es-CO", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** `2026-08-25T15:30:00Z` → `25 ago 2026`. Renders a dash for null/invalid input. */
export function formatDate(value: string | null | undefined): string {
  return format(dateFormatter, value);
}

/** Same, plus the time of day — for anything the doctor may need to place in the day. */
export function formatDateTime(value: string | null | undefined): string {
  return format(dateTimeFormatter, value);
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * A birth date or an "opened at" is a calendar date, not an instant. `new Date("1984-03-02")`
 * parses it as UTC midnight, which in America/Bogota (UTC-5) renders as the 1st — a date the
 * patient did not give us. Anchoring it to local midnight keeps the day the doctor typed.
 */
function toDate(value: string): Date {
  return new Date(DATE_ONLY.test(value) ? `${value}T00:00:00` : value);
}

function format(formatter: Intl.DateTimeFormat, value: string | null | undefined): string {
  if (!value) {
    return "—";
  }
  const date = toDate(value);
  return Number.isNaN(date.getTime()) ? "—" : formatter.format(date);
}

/** Age in whole years from a `yyyy-mm-dd` birth date. Null when it cannot be computed. */
export function ageFromBirthDate(birthDate: string | null | undefined): number | null {
  if (!birthDate) {
    return null;
  }
  const born = toDate(birthDate);
  if (Number.isNaN(born.getTime())) {
    return null;
  }

  const today = new Date();
  let age = today.getFullYear() - born.getFullYear();
  const monthDelta = today.getMonth() - born.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < born.getDate())) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}
