import { apiFetch } from "@/shared/lib/api-client";
import type { Appointment, AppointmentFilter } from "@/modules/appointments/types";

/** GET /api/v1/appointments — appointments in a date window, ordered by schedule time. */
export function getAppointments(
  filter: AppointmentFilter = {},
): Promise<Appointment[]> {
  const params = new URLSearchParams();
  if (filter.from) params.set("from", filter.from);
  if (filter.to) params.set("to", filter.to);
  if (filter.status) params.set("status", filter.status);
  const qs = params.toString();
  return apiFetch<Appointment[]>(`/api/v1/appointments${qs ? `?${qs}` : ""}`);
}
