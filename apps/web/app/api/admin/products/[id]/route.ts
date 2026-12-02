import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { adminApi, AdminApiError } from "@/lib/admin-api";
import { requireAdminSession } from "@/lib/admin-guard";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    const body = await request.json();
    const updated = await adminApi(`/admin/products/${id}`, { method: "PUT", body: JSON.stringify(body) });
    revalidateTag("products", { expire: 0 });
    return NextResponse.json(updated);
  } catch (error) {
    const status = error instanceof AdminApiError ? error.status : 500;
    return NextResponse.json({ ok: false, error: (error as Error).message }, { status });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    await adminApi(`/admin/products/${id}`, { method: "DELETE" });
    revalidateTag("products", { expire: 0 });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    const status = error instanceof AdminApiError ? error.status : 500;
    return NextResponse.json({ ok: false, error: (error as Error).message }, { status });
  }
}
