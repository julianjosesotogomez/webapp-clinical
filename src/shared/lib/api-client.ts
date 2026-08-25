/**
 * The single network client for webapp-clinical.
 *
 * This app talks to exactly ONE backend: the .NET MediCoreAI.Clinical API. It never calls the
 * Python intake service (leads-clinical-ai) nor the database directly.
 *
 * The access token lives in memory; the refresh token travels only in an httpOnly cookie, so
 * every request uses `credentials: "include"`.
 */

/** Default ceiling for a request. The API is a thin read/write layer over Postgres. */
export const DEFAULT_TIMEOUT_MS = 15_000;

/** Status this client synthesizes when a request runs out of time. */
export const TIMEOUT_STATUS = 408;

/** Status this client synthesizes when the browser could not reach the API at all. */
export const NETWORK_STATUS = 0;

let accessToken: string | null = null;

/** Set (or clear) the in-memory access token. Called by the auth module. */
export function setAccessToken(token: string | null): void {
  accessToken = token;
}

/** The current in-memory access token, if any. */
export function getAccessToken(): string | null {
  return accessToken;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    /** The backend's own explanation, from the RFC-7807 body, when it sent one. */
    public readonly detail?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Fails loudly instead of falling back to "", which used to send every request at the frontend's
 * own origin and produce 404s that looked like backend bugs. Read per call rather than at module
 * load so a production build never depends on a live API.
 */
function apiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_CLINICAL_API_URL;
  if (!configured) {
    throw new ApiError(
      NETWORK_STATUS,
      "NEXT_PUBLIC_CLINICAL_API_URL is not set — see .env.example.",
    );
  }
  return configured.replace(/\/+$/, "");
}

interface ApiFetchOptions {
  /** Skip the automatic refresh-and-retry on a 401 (used by the auth endpoints themselves). */
  skipRefresh?: boolean;
  /** Override the request ceiling in milliseconds. */
  timeoutMs?: number;
}

// Silent refresh: the refresh token rides the httpOnly cookie, so a bare POST is enough.
async function tryRefresh(baseUrl: string): Promise<boolean> {
  try {
    const res = await fetch(`${baseUrl}/api/v1/auth/refresh`, {
      method: "POST",
      credentials: "include",
      signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
    });
    if (!res.ok) {
      return false;
    }
    const data = (await res.json()) as { accessToken?: string };
    accessToken = data.accessToken ?? null;
    return accessToken !== null;
  } catch {
    return false;
  }
}

/**
 * At most one refresh in flight at a time.
 *
 * The API rotates the refresh token on every use and treats a reuse of the same token as a
 * stolen-token attack: it revokes the whole family and the doctor is logged out. Pages here fire
 * several requests at once (the leads list loads stats + rows; the detail loads the lead + the
 * plan catalog), so an expired access token would 401 all of them and, without this guard, each
 * would POST its own /auth/refresh with the same cookie. Every caller awaits the same promise.
 */
let refreshInFlight: Promise<boolean> | null = null;

function refreshOnce(baseUrl: string): Promise<boolean> {
  refreshInFlight ??= tryRefresh(baseUrl).finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

/** Test seam: drop any in-flight refresh and the in-memory token. */
export function resetApiClientState(): void {
  refreshInFlight = null;
  accessToken = null;
}

/**
 * Reads the RFC-7807 body the API sends on every error. Losing it used to turn a precise
 * "editaste el plan pero no elegiste cuál" into a generic failure message.
 */
async function readProblemDetail(response: Response): Promise<string | undefined> {
  try {
    const problem = (await response.json()) as {
      detail?: string;
      title?: string;
      errors?: Record<string, string[]>;
    };
    const fieldErrors = problem.errors
      ? Object.values(problem.errors).flat().join(" ")
      : "";
    return problem.detail || fieldErrors || problem.title || undefined;
  } catch {
    return undefined;
  }
}

/**
 * Thin fetch wrapper around the .NET API: attaches the bearer token, always sends the refresh
 * cookie, bounds the request in time, and on a 401 tries a single silent refresh + retry.
 */
export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  options: ApiFetchOptions = {},
): Promise<T> {
  const baseUrl = apiBaseUrl();
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const send = (): Promise<Response> => {
    const headers = new Headers(init.headers);
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
    if (init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    // A fresh timeout per attempt: the retry after a refresh gets its own budget.
    const timeout = AbortSignal.timeout(timeoutMs);
    const signal = init.signal ? AbortSignal.any([init.signal, timeout]) : timeout;

    return fetch(`${baseUrl}${path}`, { ...init, headers, credentials: "include", signal });
  };

  const tokenSent = accessToken;
  let response: Response;
  try {
    response = await send();
  } catch (error) {
    throw toTransportError(error, path, timeoutMs);
  }

  if (response.status === 401 && !options.skipRefresh) {
    // A concurrent request may have refreshed while this one was in flight —
    // then the 401 is stale and retrying with the new token is enough.
    const alreadyRefreshed = accessToken !== null && accessToken !== tokenSent;
    if (alreadyRefreshed || (await refreshOnce(baseUrl))) {
      try {
        response = await send();
      } catch (error) {
        throw toTransportError(error, path, timeoutMs);
      }
    }
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Request to ${path} failed (${response.status}).`,
      await readProblemDetail(response),
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

/** An abort or a dead network becomes an ApiError, so callers only ever catch one type. */
function toTransportError(error: unknown, path: string, timeoutMs: number): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  if (error instanceof DOMException && error.name === "TimeoutError") {
    return new ApiError(
      TIMEOUT_STATUS,
      `Request to ${path} timed out after ${timeoutMs} ms.`,
    );
  }
  if (error instanceof DOMException && error.name === "AbortError") {
    return new ApiError(TIMEOUT_STATUS, `Request to ${path} was aborted.`);
  }
  return new ApiError(NETWORK_STATUS, `Could not reach the API for ${path}.`);
}
