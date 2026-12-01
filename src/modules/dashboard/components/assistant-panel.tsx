"use client";

import { useState } from "react";
import { Bot, Info, Send } from "lucide-react";

import { Card } from "@/shared/components/ui/card";
import { askAssistant } from "@/modules/assistant/services/assistant-client";
import { apiErrorText } from "@/shared/lib/api-error-text";

interface Message {
  role: "assistant" | "user";
  text: string;
}

const GREETING: Message = {
  role: "assistant",
  text:
    "Hola. Soy tu asistente clínico. Puedo decirte el estado de tus leads y darte un resumen de un " +
    "paciente por su nombre. ¿En qué te ayudo?",
};

const SUGGESTIONS = [
  "¿Cuántos leads tengo por revisar?",
  "Resume un paciente por su nombre",
  "¿Qué puedes hacer?",
];

export function AssistantPanel() {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setDraft("");
    setLoading(true);
    try {
      const res = await askAssistant(trimmed);
      setMessages((prev) => [...prev, { role: "assistant", text: res.answer }]);
    } catch (e) {
      const { message } = apiErrorText(e, "No pude responder ahora mismo. Intenta de nuevo.");
      setMessages((prev) => [...prev, { role: "assistant", text: message }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="flex h-[calc(100svh-8rem)] max-h-[840px] min-h-[520px] flex-col gap-0 p-0">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Bot className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Asistente clínico</p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-success" />
            Responde sobre tus datos
          </p>
        </div>
      </div>

      {/* Conversation */}
      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex max-w-[88%] gap-2 ${
              m.role === "user" ? "flex-row-reverse self-end" : "self-start"
            }`}
          >
            {m.role === "assistant" && (
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Bot className="size-3.5" />
              </span>
            )}
            <div
              className={`rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                m.role === "user"
                  ? "rounded-tr-sm bg-primary text-primary-foreground"
                  : "rounded-tl-sm bg-muted/60 text-foreground"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex max-w-[88%] gap-2 self-start">
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Bot className="size-3.5" />
            </span>
            <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-muted/60 px-3.5 py-3">
              <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.2s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.1s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60" />
            </div>
          </div>
        )}
      </div>

      {/* Suggestions */}
      <div className="flex flex-wrap gap-2 px-4 pb-3">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            disabled={loading}
            onClick={() => send(s)}
            className="rounded-full border border-primary/15 bg-accent/50 px-3 py-1.5 text-left text-xs font-medium text-primary transition-colors hover:bg-accent disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Composer */}
      <form
        className="flex items-center gap-2 border-t border-border p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Pregúntale algo a tu asistente…"
          className="min-w-0 flex-1 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
        />
        <button
          type="submit"
          aria-label="Enviar"
          disabled={loading}
          className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary/80 disabled:opacity-50"
        >
          <Send className="size-4" />
        </button>
      </form>

      <p className="flex items-center justify-center gap-1.5 px-4 pb-3 text-center text-xs text-muted-foreground">
        <Info className="size-3" />
        Respuestas basadas en tus datos — verifica la información clínica.
      </p>
    </Card>
  );
}
