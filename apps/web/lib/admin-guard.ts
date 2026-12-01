import "server-only";
import { NextResponse } from "next/server";
import { currentAdmin } from "./admin-auth";

/** For Route Handlers under app/api/admin/*: returns a 401 Response if not signed in, else null. */
export async function requireAdminSession() {
  const email = await currentAdmin();
  if (email) return null;
  return NextResponse.json({ ok: false, error: "Not signed in" }, { status: 401 });
}
