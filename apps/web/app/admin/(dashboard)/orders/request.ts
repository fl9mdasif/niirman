/** Calls the admin sales proxy (`/api/admin/sales/...`). Throws the API's own message on failure. */
export async function request(path: string, method: "POST" | "PATCH", body: unknown) {
  const response = await fetch(`/api/admin/sales/${path}`, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw Object.assign(new Error(result?.error ?? "Could not save the change"), { warnings: result?.warnings });
  return result;
}
