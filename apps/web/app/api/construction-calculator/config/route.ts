const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export async function GET() {
  if (!apiUrl) return Response.json({ currency: "BDT", publishedDistricts: [], rateBooks: [] }, { headers: { "Cache-Control": "no-store" } });
  try {
    const response = await fetch(new URL("/calculator/config", apiUrl), { cache: "no-store" });
    return new Response(await response.text(), { status: response.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ currency: "BDT", publishedDistricts: [], rateBooks: [] }, { headers: { "Cache-Control": "no-store" } });
  }
}
