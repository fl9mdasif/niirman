import "server-only";

/** Thrown when the API responds with an error status, so callers can show a message. */
export class AdminApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/**
 * Calls apps/api's protected /admin/* routes. This runs only on apps/web's own server (inside a
 * Server Component, Route Handler or Server Action), never in the browser: the shared secret
 * below must stay off the client, and the browser's admin cookie is irrelevant here, since
 * apps/api trusts this server, not the visitor directly. See progress.md for why.
 */
export async function adminApi<T>(path: string, init?: RequestInit): Promise<T> {
  const base = process.env.NEXT_PUBLIC_API_URL;
  const apiSecret = process.env.ADMIN_API_SECRET;
  if (!base) throw new AdminApiError(503, "NEXT_PUBLIC_API_URL is not configured");
  if (!apiSecret) throw new AdminApiError(503, "ADMIN_API_SECRET is not configured");

  const response = await fetch(new URL(path, base), {
    ...init,
    cache: "no-store",
    headers: { ...init?.headers, "x-admin-secret": apiSecret, "Content-Type": "application/json" },
  });

  if (response.status === 204) return undefined as T;

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new AdminApiError(response.status, describeError(body) ?? response.statusText);
  }
  return body as T;
}

type ApiIssue = { path?: unknown[]; message?: string };

/** Turns apps/api's { error } or Zod { issues } error shape into one readable line. */
function describeError(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  if ("error" in body && typeof body.error === "string") return body.error;
  if ("issues" in body && Array.isArray(body.issues)) {
    return (body.issues as ApiIssue[])
      .map((issue) => (issue.path?.length ? `${issue.path.join(".")}: ${issue.message}` : issue.message))
      .filter(Boolean)
      .join("; ");
  }
  return null;
}
