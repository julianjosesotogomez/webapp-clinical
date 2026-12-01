"use client";

import { useEffect, useState } from "react";
import { Check, Pencil, Pill, Sparkles, X } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { cn } from "@/shared/lib/utils";
import { ApiError } from "@/shared/lib/api-client";
import { apiErrorText } from "@/shared/lib/api-error-text";
import { formatDateTime } from "@/shared/format";
import { extractFacts, getFacts, reviewFact } from "@/modules/patients/services/facts-client";
import {
  FACT_FIELDS,
  buildReview,
  codeText,
  contextTags,
  evidenceSnippet,
  medicineName,
} from "@/modules/patients/facts";
import type {
  FactNer,
  FactReviewDecision,
  FactReviewStatus,
  MedicalRecordFact,
  MedicalRecordFacts,
} from "@/modules/patients/facts-types";
import type { MedicalRecord } from "@/modules/patients/types";

/**
 * Lets the doctor choose the NER. Phase A of the delivery plan: only the rule-based reference
 * pipeline is served; the trained CRF (experimental, not promoted) is enabled in Phase B.
 */
const CRF_SELECTABLE = false;

const STATUS: Record<FactReviewStatus, { label: string; className: string }> = {
  pending: { label: "Pendiente", className: "bg-muted text-muted-foreground" },
  accepted: { label: "Aceptado", className: "bg-success/15 text-success" },
  corrected: { label: "Corregido", className: "bg-info/15 text-info" },
  rejected: { label: "Rechazado", className: "bg-destructive/10 text-destructive" },
};

function nerLabel(ner: FactNer | null): string {
  return ner === "crf" ? "CRF (experimental, no promovido)" : "Reglas y diccionarios";
}

function FactCard({
  patientId,
  item,
  record,
  onReviewed,
}: {
  patientId: string;
  item: MedicalRecordFact;
  record: MedicalRecord | null;
  onReviewed: (updated: MedicalRecordFact) => void;
}) {
  const { fact } = item;
  const [mode, setMode] = useState<"idle" | "correct" | "reject">("idle");
  const [code, setCode] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const field = FACT_FIELDS[item.field];
  const snippet = evidenceSnippet(record?.[field.key] as string | null | undefined, fact);
  const tags = contextTags(fact);
  const med = fact.medication;
  const attributes = [med?.dose?.value, med?.route?.value, med?.frequency?.value].filter(Boolean);

  async function submit(decision: FactReviewDecision) {
    setError(null);
    const built = buildReview(decision, code, notes);
    if ("error" in built) {
      setError(built.error);
      return;
    }
    setSubmitting(true);
    try {
      onReviewed(await reviewFact(patientId, item.id, built.request));
      setMode("idle");
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 409
          ? "Este hecho ya fue revisado."
          : apiErrorText(e, "No pudimos guardar la revisión. Intenta de nuevo.").message,
      );
    } finally {
      setSubmitting(false);
    }
  }

  const status = STATUS[item.reviewStatus];
  return (
    <div className="space-y-2.5 border-b border-border py-4 last:border-b-0">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{medicineName(fact)}</span>
        <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs">{codeText(fact)}</span>
        {tags.map((tag) => (
          <span key={tag} className="rounded-md bg-warning/15 px-1.5 py-0.5 text-xs text-warning">
            {tag}
          </span>
        ))}
        <span className={cn("ml-auto rounded-md px-2 py-0.5 text-xs font-medium", status.className)}>
          {status.label}
        </span>
      </div>

      <p className="text-sm text-muted-foreground">
        <span className="text-xs">{field.label}: </span>
        {snippet.before}
        <mark className="rounded bg-primary/15 px-0.5 text-foreground">{snippet.mention}</mark>
        {snippet.after}
        {!snippet.inContext && (
          <span className="ml-1 text-xs italic">(la historia cambió desde el análisis)</span>
        )}
      </p>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {attributes.length > 0 && <span>{attributes.join(" · ")}</span>}
        <span>Confianza {Math.round(fact.confidence * 100)} %</span>
      </div>
      <p className="text-xs text-muted-foreground">
        <span className="font-medium">Por qué: </span>
        {fact.reason}
      </p>

      {item.reviewStatus !== "pending" ? (
        <p className="text-xs text-muted-foreground">
          {item.correctedCode && <>Código corregido: <span className="font-mono">{item.correctedCode}</span>. </>}
          {item.doctorNotes && <>Nota: {item.doctorNotes}. </>}
          {item.reviewedAt && <>Revisado {formatDateTime(item.reviewedAt)}.</>}
        </p>
      ) : (
        <div className="space-y-2">
          {mode === "idle" && (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" disabled={submitting} onClick={() => submit("accepted")}>
                <Check data-icon="inline-start" />
                Aceptar
              </Button>
              <Button size="sm" variant="outline" disabled={submitting} onClick={() => setMode("correct")}>
                <Pencil data-icon="inline-start" />
                Corregir
              </Button>
              <Button size="sm" variant="destructive" disabled={submitting} onClick={() => setMode("reject")}>
                <X data-icon="inline-start" />
                Rechazar
              </Button>
            </div>
          )}
          {mode !== "idle" && (
            <div className="space-y-2">
              {mode === "correct" && (
                <Input
                  aria-label="Código ATC correcto"
                  placeholder="Código ATC correcto (p. ej. J01CA04)"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              )}
              <Textarea
                aria-label="Nota del médico"
                rows={2}
                placeholder={mode === "reject" ? "Por qué no es correcto (obligatorio)" : "Nota (opcional)"}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={mode === "reject" ? "destructive" : "default"}
                  disabled={submitting}
                  onClick={() => submit(mode === "reject" ? "rejected" : "corrected")}
                >
                  {submitting ? "Guardando..." : mode === "reject" ? "Confirmar rechazo" : "Guardar corrección"}
                </Button>
                <Button size="sm" variant="ghost" disabled={submitting} onClick={() => setMode("idle")}>
                  Cancelar
                </Button>
              </div>
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * «Medicamentos detectados»: the facts clinical-ml proposes from the medical record, each with its
 * evidence highlighted in the text, its code, context, confidence and reason; the doctor accepts,
 * corrects or rejects each one. "The model extracts; the doctor validates."
 */
export function MedicationFactsPanel({
  patientId,
  record,
}: {
  patientId: string;
  /** The record as currently shown: its text is where the evidence is highlighted. */
  record: MedicalRecord | null;
}) {
  const [analysis, setAnalysis] = useState<MedicalRecordFacts | null>(null);
  const [ner, setNer] = useState<FactNer>("reglas");
  const [loading, setLoading] = useState(true);
  const [analysing, setAnalysing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getFacts(patientId)
      .then((latest) => active && setAnalysis(latest))
      .catch((e) => active && setError(apiErrorText(e, "No pudimos cargar los hechos.").message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [patientId]);

  async function analyse() {
    setError(null);
    setAnalysing(true);
    try {
      setAnalysis(await extractFacts(patientId, ner));
    } catch (e) {
      const text = apiErrorText(e, "No pudimos analizar la historia clínica.");
      setError(e instanceof ApiError && e.detail ? `${text.message} ${e.detail}` : text.message);
    } finally {
      setAnalysing(false);
    }
  }

  function replace(updated: MedicalRecordFact) {
    setAnalysis((current) =>
      current && { ...current, facts: current.facts.map((f) => (f.id === updated.id ? updated : f)) },
    );
  }

  const facts = analysis?.facts ?? [];
  const pending = facts.filter((f) => f.reviewStatus === "pending").length;
  const hasText = record && Object.values(FACT_FIELDS).some((f) => (record[f.key] as string | null)?.trim());

  return (
    <Card className="overflow-hidden rounded-xl">
      <div className="flex flex-wrap items-center gap-2.5 border-b border-border px-5 py-4">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-info">
          <Pill className="size-4" />
        </span>
        <h2 className="text-sm font-semibold tracking-tight">Medicamentos detectados</h2>
        {analysis?.batchId && (
          <span className="text-xs text-muted-foreground">
            {facts.length} {facts.length === 1 ? "hecho" : "hechos"} · {pending} por revisar ·{" "}
            {nerLabel(analysis.ner)}
            {analysis.createdAt && ` · ${formatDateTime(analysis.createdAt)}`}
          </span>
        )}
        <div className="ml-auto flex items-center gap-2">
          {CRF_SELECTABLE && (
            <select
              aria-label="NER"
              className="h-8 rounded-md border border-border bg-background px-2 text-sm"
              value={ner}
              onChange={(e) => setNer(e.target.value as FactNer)}
            >
              <option value="reglas">Reglas y diccionarios</option>
              <option value="crf">CRF (experimental)</option>
            </select>
          )}
          <Button size="sm" disabled={analysing || !hasText} onClick={analyse}>
            <Sparkles data-icon="inline-start" />
            {analysing ? "Analizando..." : "Analizar medicamentos"}
          </Button>
        </div>
      </div>

      <div className="px-5 pb-2">
        {error && (
          <p role="alert" className="pt-4 text-sm text-destructive">
            {error}
          </p>
        )}
        {loading ? (
          <p className="py-4 text-sm text-muted-foreground">Cargando…</p>
        ) : facts.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground italic">
            {analysis?.createdAt
              ? "El análisis no encontró medicamentos en la historia clínica."
              : hasText
                ? "La historia clínica aún no se ha analizado."
                : "Registra la historia clínica para poder analizarla."}
          </p>
        ) : (
          facts.map((item) => (
            <FactCard key={item.id} patientId={patientId} item={item} record={record} onReviewed={replace} />
          ))
        )}
      </div>

      <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
        Propuestas automáticas del modelo propio (solo medicamentos): el médico las valida.
        {analysis?.pipelineVersion && <span className="block font-mono">{analysis.pipelineVersion}</span>}
      </p>
    </Card>
  );
}
