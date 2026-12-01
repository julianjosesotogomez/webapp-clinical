import { apiFetch } from "@/shared/lib/api-client";
import type { AssistantAnswer } from "@/modules/assistant/types";

/** POST /api/v1/assistant/query — a deterministic answer from the doctor's real data. */
export function askAssistant(text: string): Promise<AssistantAnswer> {
  return apiFetch<AssistantAnswer>("/api/v1/assistant/query", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}
