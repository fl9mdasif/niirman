import { NextResponse } from "next/server";
import { adminApi, AdminApiError } from "@/lib/admin-api";
import { requireAdminSession } from "@/lib/admin-guard";

// Leads are created only by the public Buy-Now form (see apps/api's POST /leads), so the
// dashboard only ever deletes one, never creates or edits.
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    await adminApi(`/admin/leads/${id}`, { method: "DELETE" });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    const status = error instanceof AdminApiError ? error.status : 500;
    return NextResponse.json({ ok: false, error: (error as Error).message }, { status });
  }
}
