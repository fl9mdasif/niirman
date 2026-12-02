import { adminApi, AdminApiError } from "@/lib/admin-api";
import { CalculatorAdmin } from "./CalculatorAdmin";

export const instant = false;

export type BookRow = { id: string; version: string; districtCode: string; status: string; effectiveAt: string; reviewAt: string; publishedAt: string | null; _count: { items: number } };
export type ProfileRow = { id: string; version: string; rateBookVersion: string; districtCode: string; status: string; buildingType: string; structure: string; foundation: string; finish: string; scope: string; effectiveAt: string; reviewAt: string; publishedAt: string | null };
export type AuditRow = { id: string; entityType: string; entityId: string; action: string; actor: string; createdAt: string };

export default async function AdminCalculatorPage() {
  let books: BookRow[] = [];
  let profiles: ProfileRow[] = [];
  let audit: AuditRow[] = [];
  let error: string | null = null;
  try {
    [books, profiles, audit] = await Promise.all([
      adminApi<BookRow[]>("/admin/calculator/rate-books"),
      adminApi<ProfileRow[]>("/admin/calculator/profiles"),
      adminApi<AuditRow[]>("/admin/calculator/audit"),
    ]);
  } catch (cause) { error = cause instanceof AdminApiError ? cause.message : "Could not load calculator data"; }
  return <div className="mx-auto max-w-6xl space-y-6">
    <div><h1 className="font-display text-3xl text-cream">Cost Calculator</h1><p className="mt-2 max-w-3xl text-sm text-cream/70">Publish verified district rates and engineer-reviewed quantity profiles. Drafts never appear in public estimates. Published versions cannot be edited.</p></div>
    {error ? <p role="alert" className="rounded-xl border border-amber/30 bg-amber/10 p-4 text-sm text-amber">{error}</p> : <CalculatorAdmin initialBooks={books} initialProfiles={profiles} initialAudit={audit} />}
  </div>;
}
