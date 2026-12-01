/** Lifecycle of an appointment — mirrors the .NET AppointmentStatus (snake_case over the wire). */
export type AppointmentStatus = "scheduled" | "confirmed" | "completed" | "cancelled";

/** Mirrors the .NET AppointmentDto (camelCase; scheduledAt is an ISO instant). */
export interface Appointment {
  id: string;
  patientId: string;
  patientName: string | null;
  scheduledAt: string;
  durationMin: number;
  status: AppointmentStatus;
  reason: string | null;
}

/** Query filters for the appointments list. */
export interface AppointmentFilter {
  /** Scheduled-at lower bound, inclusive (ISO instant, treated as UTC by the API). */
  from?: string;
  /** Scheduled-at upper bound, inclusive (ISO instant). */
  to?: string;
  status?: AppointmentStatus;
}
