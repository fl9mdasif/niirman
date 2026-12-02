import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { adminApi, AdminApiError } from "@/lib/admin-api";
import { requireAdminSession } from "@/lib/admin-guard";

export async function GET() {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    return NextResponse.json(await adminApi("/admin/projects"));
  } catch (error) {
    const status = error instanceof AdminApiError ? error.status : 500;
    return NextResponse.json({ ok: false, error: (error as Error).message }, { status });
  }
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json();
    const created = await adminApi("/admin/projects", { method: "POST", body: JSON.stringify(body) });
    revalidateTag("projects", { expire: 0 });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    const status = error instanceof AdminApiError ? error.status : 500;
    return NextResponse.json({ ok: false, error: (error as Error).message }, { status });
  }
}
