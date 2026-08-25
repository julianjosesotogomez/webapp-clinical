import { ApiError, NETWORK_STATUS, TIMEOUT_STATUS } from "@/shared/lib/api-client";

/**
 * One place that turns a failed request into something a doctor can act on.
 *
 * Mirrors what the intake app does (`use-intake-chat.ts`): a message in Spanish plus whether
 * retrying is worth it, so every screen reacts the same way to the same status. The backend's own
 * `detail` wins when it sent one — it is written for this audience and is more specific than
 * anything generic we could say.
 */
export interface ApiErrorText {
  message: string;
  /** True when pressing the same button again could plausibly work. */
  retryable: boolean;
}

const BY_STATUS: Record<number, ApiErrorText> = {
  [NETWORK_STATUS]: {
    message: "No pudimos conectar con el servidor. Revisa tu conexión.",
    retryable: true,
  },
  [TIMEOUT_STATUS]: {
    message: "El servidor tardó demasiado en responder.",
    retryable: true,
  },
  400: { message: "Revisa los datos: el servidor los rechazó.", retryable: false },
  401: { message: "Tu sesión expiró. Vuelve a iniciar sesión.", retryable: false },
  403: { message: "Tu cuenta no tiene permiso para esta acción.", retryable: false },
  404: { message: "No encontramos lo que buscabas.", retryable: false },
  409: { message: "Otra persona se adelantó: esto ya fue procesado.", retryable: false },
  429: { message: "Demasiados intentos. Espera un momento.", retryable: true },
  503: { message: "El servicio no está disponible en este momento.", retryable: true },
};

const UNEXPECTED: ApiErrorText = {
  message: "Ocurrió un error inesperado.",
  retryable: true,
};

export function apiErrorText(error: unknown, fallback?: string): ApiErrorText {
  if (!(error instanceof ApiError)) {
    return { ...UNEXPECTED, message: fallback ?? UNEXPECTED.message };
  }

  const known = BY_STATUS[error.status] ?? (error.status >= 500 ? BY_STATUS[503] : UNEXPECTED);

  // A 400 without a body says nothing useful; with one it names the offending field.
  return {
    message: error.detail ?? fallback ?? known.message,
    retryable: known.retryable,
  };
}
