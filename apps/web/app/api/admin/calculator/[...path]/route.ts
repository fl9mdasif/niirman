import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/admin-auth";
import { adminApi, AdminApiError } from "@/lib/admin-api";

type Context = { params: Promise<{ path: string[] }> };

async function forward(request: Request, context: Context, method: "GET" | "POST" | "PUT") {
  const email = await currentAdmin();
  if (!email) return NextResponse.json({ ok: false, error: "Not signed in" }, { status: 401 });
  const origin = request.headers.get("origin");
  if (method !== "GET" && origin && origin !== new URL(request.url).origin) return NextResponse.json({ ok: false, error: "Invalid origin" }, { status: 403 });
  const segments = (await context.params).path;
  if (segments.length < 1 || segments.length > 3 || segments.some((part) => !/^[a-zA-Z0-9_-]+$/.test(part))) return NextResponse.json({ ok: false, error: "Invalid path" }, { status: 400 });
  const path = `/admin/calculator/${segments.join("/")}`;
  if (!/^\/admin\/calculator\/(?:audit|(?:rate-books|profiles)(?:\/[a-zA-Z0-9_-]+(?:\/(?:publish|archive))?)?)$/.test(path)) return NextResponse.json({ ok: false, error: "Invalid path" }, { status: 400 });
  try {
    const raw = method === "GET" ? undefined : await request.text();
    if (raw && raw.length > 250_000) return NextResponse.json({ ok: false, error: "Payload too large" }, { status: 413 });
    const data = await adminApi(path, { method, body: raw, headers: { "x-admin-email": email } });
    return NextResponse.json(data, { status: method === "POST" && segments.length === 1 ? 201 : 200 });
  } catch (error) {
    const status = error instanceof AdminApiError ? error.status : 500;
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "Calculator admin request failed" }, { status });
  }
}

export async function GET(request: Request, context: Context) { return forward(request, context, "GET"); }
export async function POST(request: Request, context: Context) { return forward(request, context, "POST"); }
export async function PUT(request: Request, context: Context) { return forward(request, context, "PUT"); }
