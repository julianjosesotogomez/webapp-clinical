/** What the assistant understood — mirrors the .NET AssistantIntent (snake_case over the wire). */
export type AssistantIntent = "lead_status" | "patient_summary" | "help";

/** Mirrors the .NET AssistantAnswer. Built deterministically from real data (no LLM in this phase). */
export interface AssistantAnswer {
  intent: AssistantIntent;
  answer: string;
  /** Set when the answer is about a specific patient — lets the UI link to it. */
  patientId: string | null;
  /** Set when the answer is about a specific lead. */
  leadId: string | null;
}
