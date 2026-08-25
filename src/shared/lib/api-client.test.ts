import { afterEach, describe, expect, it, vi } from "vitest"

import {
  ApiError,
  apiFetch,
  getAccessToken,
  NETWORK_STATUS,
  resetApiClientState,
  setAccessToken,
  TIMEOUT_STATUS,
} from "@/shared/lib/api-client"

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

const unauthorized = () => new Response(null, { status: 401 })

const isRefresh = (url: string) => url.endsWith("/api/v1/auth/refresh")

const authHeader = (init?: RequestInit) =>
  new Headers(init?.headers).get("Authorization")

afterEach(() => {
  resetApiClientState()
  vi.unstubAllGlobals()
})

describe("silent refresh", () => {
  it("refreshes once for concurrent 401s and retries every request", async () => {
    setAccessToken("expired")
    let refreshCalls = 0

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        if (isRefresh(url)) {
          refreshCalls += 1
          // Resolve on a later tick so all three 401s land while it is in flight.
          await new Promise((resolve) => setTimeout(resolve, 5))
          return json({ accessToken: "fresh" })
        }
        return authHeader(init) === "Bearer fresh"
          ? json({ ok: true })
          : unauthorized()
      }),
    )

    const results = await Promise.all([
      apiFetch<{ ok: boolean }>("/api/v1/leads"),
      apiFetch<{ ok: boolean }>("/api/v1/leads/stats"),
      apiFetch<{ ok: boolean }>("/api/v1/medical-plans"),
    ])

    expect(refreshCalls).toBe(1)
    expect(results).toEqual([{ ok: true }, { ok: true }, { ok: true }])
    expect(getAccessToken()).toBe("fresh")
  })

  it("retries without refreshing when another request already refreshed", async () => {
    setAccessToken("expired")
    let refreshCalls = 0

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        if (isRefresh(url)) {
          refreshCalls += 1
          return json({ accessToken: "fresh" })
        }
        if (authHeader(init) === "Bearer expired") {
          // By the time this 401 comes back, a concurrent request has refreshed.
          setAccessToken("fresh")
          return unauthorized()
        }
        return json({ ok: true })
      }),
    )

    await expect(apiFetch("/api/v1/leads")).resolves.toEqual({ ok: true })
    expect(refreshCalls).toBe(0)
  })

  it("allows a new refresh after the previous one settled", async () => {
    setAccessToken("expired")
    let refreshCalls = 0
    let accepted = "none"

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        if (isRefresh(url)) {
          refreshCalls += 1
          accepted = `t${refreshCalls}`
          return json({ accessToken: accepted })
        }
        return authHeader(init) === `Bearer ${accepted}`
          ? json({ ok: true })
          : unauthorized()
      }),
    )

    await apiFetch("/api/v1/leads")
    setAccessToken("expired-again")
    await apiFetch("/api/v1/leads")

    expect(refreshCalls).toBe(2)
  })

  it("surfaces the original 401 when the refresh fails", async () => {
    setAccessToken("expired")

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        isRefresh(url) ? new Response(null, { status: 401 }) : unauthorized(),
      ),
    )

    await expect(apiFetch("/api/v1/leads")).rejects.toMatchObject({
      name: "ApiError",
      status: 401,
    })
  })

  it("never refreshes when skipRefresh is set", async () => {
    const fetchMock = vi.fn(async () => unauthorized())
    vi.stubGlobal("fetch", fetchMock)

    await expect(
      apiFetch("/api/v1/auth/login", { method: "POST" }, { skipRefresh: true }),
    ).rejects.toBeInstanceOf(ApiError)

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})

describe("request shaping", () => {
  it("sends the bearer token, the cookie and a JSON content type", async () => {
    setAccessToken("live")
    const fetchMock = vi.fn(async () => json({ ok: true }))
    vi.stubGlobal("fetch", fetchMock)

    await apiFetch("/api/v1/leads/x/review", {
      method: "PATCH",
      body: JSON.stringify({ decision: "approved" }),
    })

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(authHeader(init)).toBe("Bearer live")
    expect(new Headers(init.headers).get("Content-Type")).toBe("application/json")
    expect(init.credentials).toBe("include")
  })

  it("returns undefined for a 204", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 204 })))
    await expect(apiFetch("/api/v1/auth/logout", { method: "POST" })).resolves
      .toBeUndefined()
  })

  it("throws an ApiError carrying the status", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 409 })))

    await expect(apiFetch("/api/v1/leads/x/review")).rejects.toMatchObject({
      name: "ApiError",
      status: 409,
    })
  })
})

describe("error reporting", () => {
  it("carries the backend's own explanation from the ProblemDetails body", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        json({ title: "Bad Request", detail: "finalPlanId es obligatorio al editar." }, 400),
      ),
    )

    await expect(apiFetch("/api/v1/leads/x/review")).rejects.toMatchObject({
      status: 400,
      detail: "finalPlanId es obligatorio al editar.",
    })
  })

  it("falls back to the validation errors when there is no detail", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        json({ title: "Validation", errors: { lastName: ["Requerido"] } }, 400),
      ),
    )

    await expect(apiFetch("/api/v1/leads/x/activate")).rejects.toMatchObject({
      detail: "Requerido",
    })
  })

  it("survives an error response with no body at all", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 500 })))

    await expect(apiFetch("/api/v1/leads")).rejects.toMatchObject({
      status: 500,
      detail: undefined,
    })
  })

  it("reports a timeout as 408", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new DOMException("timed out", "TimeoutError")
      }),
    )

    await expect(apiFetch("/api/v1/leads", {}, { timeoutMs: 5 })).rejects.toMatchObject({
      name: "ApiError",
      status: TIMEOUT_STATUS,
    })
  })

  it("reports an unreachable API as a transport error, not a crash", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch")
      }),
    )

    await expect(apiFetch("/api/v1/leads")).rejects.toMatchObject({
      name: "ApiError",
      status: NETWORK_STATUS,
    })
  })

  it("refuses to run against the frontend's own origin when the API URL is unset", async () => {
    const configured = process.env.NEXT_PUBLIC_CLINICAL_API_URL
    const fetchMock = vi.fn()
    vi.stubGlobal("fetch", fetchMock)
    delete process.env.NEXT_PUBLIC_CLINICAL_API_URL

    try {
      await expect(apiFetch("/api/v1/leads")).rejects.toBeInstanceOf(ApiError)
      expect(fetchMock).not.toHaveBeenCalled()
    } finally {
      process.env.NEXT_PUBLIC_CLINICAL_API_URL = configured
    }
  })
})
