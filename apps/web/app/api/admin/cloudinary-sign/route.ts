import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-guard";

const allowedFolders = ["niirman/products", "niirman/projects"];

/**
 * Signs a Cloudinary upload so the browser can send the file straight to Cloudinary, without
 * CLOUDINARY_API_SECRET ever reaching the browser. See Cloudinary's "Signed uploads" docs: the
 * signature is sha1 of every parameter the upload will send (sorted, unencoded) plus the secret.
 */
export async function GET(request: Request) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  const secret = process.env.CLOUDINARY_API_SECRET;
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY;
  if (!secret || !cloudName || !apiKey) {
    return NextResponse.json({ ok: false, error: "Cloudinary is not configured" }, { status: 503 });
  }

  const folder = new URL(request.url).searchParams.get("folder");
  if (!folder || !allowedFolders.includes(folder)) {
    return NextResponse.json({ ok: false, error: "Unknown folder" }, { status: 400 });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest("hex");

  return NextResponse.json({ cloudName, apiKey, folder, timestamp, signature });
}
