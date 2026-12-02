import { adminApi } from "@/lib/admin-api";
import { calculatorInputSchema, type CalculatorProfileInput, type CalculatorRateBookInput } from "@/lib/calculator";
import { CalculatorInputError, calculateArea, estimateConstruction } from "@/lib/calculator-engine";

const requests = new Map<string, { count: number; reset: number }>();

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > 20_000) return Response.json({ ok: false, error: "Input is too large" }, { status: 413 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  if (requests.size > 10_000) for (const [key, value] of requests) if (value.reset < now) requests.delete(key);
  const prior = requests.get(ip);
  const rate = !prior || prior.reset < now ? { count: 1, reset: now + 60_000 } : { ...prior, count: prior.count + 1 };
  requests.set(ip, rate);
  if (rate.count > 30) return Response.json({ ok: false, error: "Too many calculations. Please wait a minute." }, { status: 429 });
  const parsed = calculatorInputSchema.safeParse(JSON.parse(raw || "null"));
  if (!parsed.success) return Response.json({ ok: false, issues: parsed.error.issues }, { status: 422 });
  try {
    const input = parsed.data;
    const measured = calculateArea(input);
    let book: CalculatorRateBookInput | null = null;
    let profile: CalculatorProfileInput | null = null;
    try {
      const resolved = await adminApi<{ book: CalculatorRateBookInput | null; profile: CalculatorProfileInput | null }>("/admin/calculator/resolve", {
        method: "POST", body: JSON.stringify({ input, totalGrossSqft: measured.total.toFixed(4), normalFloors: measured.floors }),
      });
      book = resolved.book;
      profile = resolved.profile;
    } catch {
      // Area conversion is still useful when the pricing database is down; no cost is invented.
    }
    return Response.json(estimateConstruction(input, book, profile), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof CalculatorInputError) return Response.json({ ok: false, error: error.message }, { status: 422 });
    return Response.json({ ok: false, error: "Calculator is temporarily unavailable" }, { status: 503 });
  }
}
