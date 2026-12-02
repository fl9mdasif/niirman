"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { calculatorCopy } from "@/lib/calculator-copy";
import { calculatorCategories, type EstimateResult } from "@/lib/calculator";
import { calculatorDistricts } from "@/lib/calculator-districts";

type Locale = "en" | "bn";
type AreaUnit = "sqft" | "sqm" | "decimal" | "katha" | "bigha" | "acre";
type FloorKind = "normal" | "basement" | "roof_room" | "stair_headroom";
type FloorDraft = { id: string; name: string; kind: FloorKind; value: string; unit: AreaUnit };
type Draft = {
  districtCode: string; mode: "plot" | "dimensions" | "knownGrossArea" | "perFloor";
  plotValue: string; plotUnit: AreaUnit; length: string; width: string; dimensionUnit: "ft" | "m";
  footprintBasis: "explicit" | "coverage"; footprintValue: string; footprintUnit: AreaUnit; coveragePct: string;
  grossValue: string; grossUnit: AreaUnit; normalFloors: string; floors: FloorDraft[]; specialFloors: FloorDraft[];
  buildingType: "residential" | "commercial"; structure: "rcc" | "other"; foundation: "unknown" | "shallow" | "pile";
  finish: "economy" | "standard" | "premium"; scope: "structure" | "complete";
  bedrooms: string; bathrooms: string; kitchens: string; extras: string[]; contingencyPct: string;
};

const defaults: Draft = {
  districtCode: "CHUADANGA", mode: "plot", plotValue: "", plotUnit: "decimal", length: "", width: "", dimensionUnit: "ft",
  footprintBasis: "explicit", footprintValue: "", footprintUnit: "sqft", coveragePct: "", grossValue: "", grossUnit: "sqft", normalFloors: "1",
  floors: [{ id: "floor-1", name: "Ground floor", kind: "normal", value: "", unit: "sqft" }], specialFloors: [],
  buildingType: "residential", structure: "rcc", foundation: "unknown", finish: "standard", scope: "complete",
  bedrooms: "", bathrooms: "", kitchens: "", extras: [], contingencyPct: "0",
};
const units: AreaUnit[] = ["sqft", "sqm", "decimal", "katha", "bigha", "acre"];
const unitBn: Record<AreaUnit, string> = { sqft: "বর্গফুট", sqm: "বর্গমিটার", decimal: "শতক", katha: "কাঠা", bigha: "বিঘা", acre: "একর" };
const translatedResultText: [string, string][] = [
  ["Area is gross built-up area. Stairs, walls and covered common areas should be included in supplied areas.", "এটি মোট নির্মিত আয়তন। আপনার দেওয়া আয়তনে প্রযোজ্য সিঁড়ি, দেয়াল ও ঢাকা সাধারণ অংশ অন্তর্ভুক্ত থাকা উচিত।"],
  ["Katha = 720 sqft and bigha = 14,400 sqft; local deed/survey measurements take precedence.", "১ কাঠা = ৭২০ বর্গফুট ও ১ বিঘা = ১৪,৪০০ বর্গফুট ধরা হয়েছে; প্রকৃত জমির মাপে দলিল/জরিপ প্রাধান্য পাবে।"],
  ["Coverage is a budgeting assumption, not a setback, FAR or building approval.", "কভারেজ বাজেটের অনুমান; ছাড়, FAR বা ভবন নির্মাণের অনুমোদন নয়।"],
  ["Known gross area is the total for all normal floors and is not multiplied by floor count again.", "জানা মোট আয়তন সব সাধারণ তলার মোট; তলার সংখ্যা দিয়ে আবার গুণ করা হয়নি।"],
  ["Foundation and soil conditions are unknown; this cannot be a complete project estimate.", "ভিত্তি ও মাটির অবস্থা জানা নেই; সম্পূর্ণ প্রকল্পের হিসাব দেওয়া যাবে না।"],
  ["Special floor areas require a separately approved pricing profile.", "বিশেষ তলার জন্য আলাদা অনুমোদিত দরের নিয়ম প্রয়োজন।"],
  ["No published, current rate book exists for this district.", "এই জেলার জন্য বর্তমান অনুমোদিত দরতালিকা প্রকাশিত নেই।"],
  ["No approved quantity profile supports this building scenario.", "এই ভবনের জন্য অনুমোদিত পরিমাণের নিয়ম নেই।"],
  ["No approved quantity and rate are available.", "অনুমোদিত পরিমাণ ও দর নেই।"],
  ["Outside the selected work scope.", "নির্বাচিত কাজের পরিধির বাইরে।"],
  ["Required measurements or room counts are missing.", "প্রয়োজনীয় মাপ বা ঘরের সংখ্যা নেই।"],
  ["Approved item/rate coverage is missing.", "অনুমোদিত উপকরণ/দরের তথ্য অসম্পূর্ণ।"],
  ["Installed work allowance; raw material quantities are not inferred.", "সমন্বিত কাজের বরাদ্দ; কাঁচামালের পরিমাণ অনুমান করা হয়নি।"],
  ["Editable budget reserve, calculated once on known costs.", "পরিবর্তনযোগ্য অতিরিক্ত বরাদ্দ, জানা খরচের ওপর একবার যোগ করা হয়েছে।"],
  ["No priced base cost exists for a reserve calculation.", "জানা মূল খরচ না থাকায় বরাদ্দের হিসাব হয়নি।"],
];
const localResultText = (value: string, locale: Locale) => {
  const pair = translatedResultText.find(([en, bn]) => en === value || bn === value);
  return pair ? pair[locale === "bn" ? 1 : 0] : value;
};
const fieldClass = "min-h-11 w-full rounded-xl border border-cream/20 bg-shade px-3 py-2.5 text-cream outline-none focus:border-amber";
const labelClass = "font-body mb-1.5 block text-sm font-medium text-cream/85";
const panelClass = "rounded-2xl border border-cream/15 bg-glass p-5 sm:p-6";

function money(value: string, locale: Locale) {
  return new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US", { maximumFractionDigits: 2 }).format(Number(value));
}
function plain(value: string | null, locale: Locale) { return value === null ? "—" : money(value, locale); }
function readableError(body: unknown, locale: Locale): string {
  const fallback = locale === "bn" ? "হিসাব করা যায়নি। তথ্যগুলো যাচাই করে আবার চেষ্টা করুন।" : "Could not calculate. Please try again.";
  if (!body || typeof body !== "object") return fallback;
  if ("error" in body && typeof body.error === "string") return body.error;
  if ("issues" in body && Array.isArray(body.issues)) return locale === "bn"
    ? `${fallback} (${body.issues.map((issue: { path?: (string | number)[] }) => issue.path?.join(".") ?? "input").join(", ")})`
    : body.issues.map((issue: { path?: (string | number)[]; message?: string }) => `${issue.path?.join(".") ?? "Input"}: ${issue.message ?? "Invalid"}`).join("; ");
  return fallback;
}

export function CalculatorClient({ locale }: { locale: Locale }) {
  const t = calculatorCopy[locale];
  const [draft, setDraft] = useState<Draft>(defaults);
  const [result, setResult] = useState<EstimateResult | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [publishedDistricts, setPublishedDistricts] = useState<string[]>([]);

  useEffect(() => {
    document.documentElement.lang = locale;
    let saved: { draft?: Draft; result?: EstimateResult } | null = null;
    try { saved = JSON.parse(sessionStorage.getItem("niirman-calculator-draft") ?? "null"); } catch { /* ignore corrupt browser storage */ }
    const frame = requestAnimationFrame(() => {
      if (saved?.draft) setDraft({ ...defaults, ...saved.draft });
      if (saved?.result?.inputsSummary) setResult(saved.result);
      setLoaded(true);
    });
    fetch("/api/construction-calculator/config").then((response) => response.json()).then((data) => {
      if (Array.isArray(data.publishedDistricts)) setPublishedDistricts(data.publishedDistricts);
    }).catch(() => undefined);
    return () => { cancelAnimationFrame(frame); document.documentElement.lang = "en"; };
  }, [locale]);
  useEffect(() => {
    if (!loaded) return;
    sessionStorage.setItem("niirman-calculator-draft", JSON.stringify({ draft, result }));
  }, [draft, result, loaded]);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) { setDraft((current) => ({ ...current, [key]: value })); setResult(null); setError(null); }
  function updateFloor(list: "floors" | "specialFloors", id: string, key: keyof FloorDraft, value: string) {
    update(list, draft[list].map((floor) => floor.id === id ? { ...floor, [key]: value } : floor));
  }
  function addFloor(list: "floors" | "specialFloors") {
    const floor: FloorDraft = { id: crypto.randomUUID(), name: list === "floors" ? `Floor ${draft.floors.length + 1}` : "Basement", kind: list === "floors" ? "normal" : "basement", value: "", unit: "sqft" };
    update(list, [...draft[list], floor]);
  }
  function areaOf(value: string, unit: AreaUnit) { return { value, unit }; }
  function floorsOf(rows: FloorDraft[]) { return rows.map((floor) => ({ name: floor.name, kind: floor.kind, area: areaOf(floor.value, floor.unit) })); }
  function payload() {
    const footprint = draft.footprintBasis === "explicit"
      ? { basis: "explicit", area: areaOf(draft.footprintValue, draft.footprintUnit) }
      : { basis: "coverage", percentage: draft.coveragePct };
    const specialFloors = floorsOf(draft.specialFloors);
    const area = draft.mode === "plot" ? { mode: "plot", plot: areaOf(draft.plotValue, draft.plotUnit), footprint, normalFloors: draft.normalFloors, specialFloors }
      : draft.mode === "dimensions" ? { mode: "dimensions", length: draft.length, width: draft.width, unit: draft.dimensionUnit, footprint, normalFloors: draft.normalFloors, specialFloors }
      : draft.mode === "knownGrossArea" ? { mode: "knownGrossArea", gross: areaOf(draft.grossValue, draft.grossUnit), normalFloors: draft.normalFloors, specialFloors }
      : { mode: "perFloor", floors: floorsOf(draft.floors) };
    return {
      locale, districtCode: draft.districtCode, area,
      building: { type: draft.buildingType, structure: draft.structure, foundation: draft.foundation, finish: draft.finish, scope: draft.scope },
      rooms: { bedrooms: draft.bedrooms.trim() === "" ? null : draft.bedrooms, bathrooms: draft.bathrooms.trim() === "" ? null : draft.bathrooms, kitchens: draft.kitchens.trim() === "" ? null : draft.kitchens },
      extras: draft.extras, contingencyPct: draft.contingencyPct || "0", displayCurrency: "BDT",
    };
  }
  async function calculate(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(null);
    try {
      const response = await fetch("/api/construction-calculator/estimate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload()) });
      const body = await response.json();
      if (!response.ok) throw new Error(readableError(body, locale));
      setResult(body as EstimateResult);
      requestAnimationFrame(() => document.getElementById("calculator-results")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not calculate"); }
    finally { setBusy(false); }
  }
  function reset() { setDraft(defaults); setResult(null); setError(null); sessionStorage.removeItem("niirman-calculator-draft"); }

  function field(label: string, value: string, onChange: (value: string) => void, options?: { hint?: string; placeholder?: string; required?: boolean; inputMode?: "decimal" | "numeric" }) {
    return <label className="block"><span className={labelClass}>{label}</span><input className={fieldClass} value={value} onChange={(event) => onChange(event.target.value)} placeholder={options?.placeholder} inputMode={options?.inputMode ?? "decimal"} required={options?.required} autoComplete="off" />{options?.hint && <span className="mt-1.5 block text-xs text-cream/55">{options.hint}</span>}</label>;
  }
  function select<T extends string>(label: string, value: T, options: [T, string][], onChange: (value: T) => void, hint?: string) {
    return <label className="block"><span className={labelClass}>{label}</span><select className={fieldClass} value={value} onChange={(event) => onChange(event.target.value as T)}>{options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}</select>{hint && <span className="mt-1.5 block text-xs text-cream/55">{hint}</span>}</label>;
  }
  function unitSelect(value: AreaUnit, onChange: (value: AreaUnit) => void) { return select(t.unit, value, units.map((unit) => [unit, locale === "bn" ? unitBn[unit] : unit]), onChange); }
  function floorRows(rows: FloorDraft[], list: "floors" | "specialFloors") {
    return <div className="space-y-3">{rows.map((floor) => <div key={floor.id} className="grid gap-3 rounded-xl border border-cream/10 bg-shade/60 p-3 sm:grid-cols-[1.2fr_1fr_1fr_0.7fr_auto]">
      {field(t.floorName, floor.name, (value) => updateFloor(list, floor.id, "name", value), { inputMode: "decimal", required: true })}
      {select(t.floorKind, floor.kind, [["normal", t.normalFloor], ["basement", t.basement], ["roof_room", t.roofRoom], ["stair_headroom", t.stair]], (value) => updateFloor(list, floor.id, "kind", value))}
      {field(t.area, floor.value, (value) => updateFloor(list, floor.id, "value", value), { required: true })}
      {unitSelect(floor.unit, (value) => updateFloor(list, floor.id, "unit", value))}
      <button type="button" onClick={() => update(list, rows.filter((row) => row.id !== floor.id))} className="self-end rounded-xl border border-cream/20 px-3 py-2.5 text-sm text-cream/70 hover:text-cream">{t.remove}</button>
    </div>)}<button type="button" onClick={() => addFloor(list)} className="min-h-11 rounded-full border border-amber/50 px-5 text-sm font-semibold text-amber hover:bg-amber/10">{list === "floors" ? t.addFloor : t.addSpecial}</button></div>;
  }
  function heading(number: number, title: string): ReactNode { return <h2 className="mb-5 flex items-center gap-3 font-display text-xl text-cream"><span className="grid size-8 place-items-center rounded-full bg-amber/15 font-body text-sm text-amber">{number}</span>{title}</h2>; }

  return <div lang={locale} className="font-body mx-auto max-w-7xl px-5 pb-20 md:px-9">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber/20 bg-amber/5 px-5 py-4">
      <p className="max-w-2xl text-sm text-cream/80">{t.intro}</p>
      <div className="flex items-center gap-2 text-sm"><span className="text-cream/65">{t.language}</span><Link href="/bn/construction-cost-calculator" aria-current={locale === "bn" ? "page" : undefined} className={`rounded-full px-3 py-2 ${locale === "bn" ? "bg-amber text-ink" : "border border-cream/25 text-cream"}`}>বাংলা</Link><Link href="/construction-cost-calculator" aria-current={locale === "en" ? "page" : undefined} className={`rounded-full px-3 py-2 ${locale === "en" ? "bg-amber text-ink" : "border border-cream/25 text-cream"}`}>English</Link></div>
    </div>
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.8fr)]">
      <form onSubmit={calculate} className="space-y-5" noValidate>
        <section className={panelClass} aria-labelledby="area-heading">{heading(1, t.mode)}
          <div className="grid gap-4 sm:grid-cols-2">
            {select(t.location, draft.districtCode, calculatorDistricts.map(([code, en, bn]) => [code, locale === "bn" ? bn : en]), (value) => update("districtCode", value), t.regionHelp)}
            {select(t.mode, draft.mode, [["plot", t.plot], ["dimensions", t.dimensions], ["knownGrossArea", t.known], ["perFloor", t.perFloor]], (value) => update("mode", value))}
          </div>
          {publishedDistricts.length > 0 && <p className="mt-3 text-xs text-cream/60">{locale === "bn" ? "বর্তমানে দর প্রকাশিত জেলা" : "Districts with published rates"}: {publishedDistricts.join(", ")}</p>}
          {draft.mode === "plot" && <div className="mt-5 grid gap-4 sm:grid-cols-2">{field(t.landSize, draft.plotValue, (value) => update("plotValue", value), { required: true })}{unitSelect(draft.plotUnit, (value) => update("plotUnit", value))}</div>}
          {draft.mode === "dimensions" && <div className="mt-5 grid gap-4 sm:grid-cols-3">{field(t.length, draft.length, (value) => update("length", value), { required: true })}{field(t.width, draft.width, (value) => update("width", value), { required: true })}{select(t.unit, draft.dimensionUnit, [["ft", "ft"], ["m", "m"]], (value) => update("dimensionUnit", value))}</div>}
          {(draft.mode === "plot" || draft.mode === "dimensions") && <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {select(t.footprintBasis, draft.footprintBasis, [["explicit", t.explicit], ["coverage", t.coverage]], (value) => update("footprintBasis", value))}
            {draft.footprintBasis === "explicit" ? <div className="grid grid-cols-[1fr_130px] gap-2">{field(t.footprint, draft.footprintValue, (value) => update("footprintValue", value), { required: true })}{unitSelect(draft.footprintUnit, (value) => update("footprintUnit", value))}</div> : field(t.coveragePct, draft.coveragePct, (value) => update("coveragePct", value), { required: true, hint: t.coverageHelp })}
          </div>}
          {draft.mode === "knownGrossArea" && <div className="mt-5 grid gap-4 sm:grid-cols-2">{field(t.totalGross, draft.grossValue, (value) => update("grossValue", value), { required: true })}{unitSelect(draft.grossUnit, (value) => update("grossUnit", value))}</div>}
          {draft.mode !== "perFloor" && <div className="mt-5 max-w-sm">{field(t.floorCount, draft.normalFloors, (value) => update("normalFloors", value), { required: true, inputMode: "numeric", hint: t.floorHint })}</div>}
          {draft.mode === "perFloor" && <div className="mt-5">{floorRows(draft.floors, "floors")}</div>}
        </section>
        <section className={panelClass}>{heading(2, t.building)}<div className="grid gap-4 sm:grid-cols-2">
          {select(t.buildingType, draft.buildingType, [["residential", t.residential], ["commercial", t.commercial]], (value) => update("buildingType", value))}
          {select(t.constructionType, draft.structure, [["rcc", t.rcc], ["other", t.other]], (value) => update("structure", value))}
          {select(t.foundation, draft.foundation, [["unknown", t.unknown], ["shallow", t.shallow], ["pile", t.pile]], (value) => update("foundation", value), t.foundationHint)}
          {select(t.finish, draft.finish, [["economy", t.economy], ["standard", t.standard], ["premium", t.premium]], (value) => update("finish", value))}
          {select(t.scope, draft.scope, [["structure", t.structure], ["complete", t.complete]], (value) => update("scope", value), t.scopeHelp)}
        </div></section>
        <details className={panelClass}><summary className="cursor-pointer font-display text-xl text-cream">3. {t.advanced}</summary><div className="mt-5 space-y-6">
          <div><h3 className="mb-3 text-base font-semibold text-cream">{t.rooms}</h3><p className="mb-3 text-xs text-cream/60">{t.blankUnknown}</p><div className="grid gap-4 sm:grid-cols-3">{field(t.bedrooms, draft.bedrooms, (value) => update("bedrooms", value), { inputMode: "numeric" })}{field(t.bathrooms, draft.bathrooms, (value) => update("bathrooms", value), { inputMode: "numeric" })}{field(t.kitchens, draft.kitchens, (value) => update("kitchens", value), { inputMode: "numeric" })}</div></div>
          {draft.mode !== "perFloor" && <div><h3 className="mb-3 font-semibold text-cream">{t.special}</h3>{floorRows(draft.specialFloors, "specialFloors")}</div>}
          <fieldset><legend className="mb-3 font-semibold text-cream">{t.extras}</legend><div className="space-y-2">{[["external", t.external], ["optional_systems", t.optionalSystems]].map(([code, label]) => <label key={code} className="flex min-h-11 items-center gap-3 rounded-xl border border-cream/15 px-3"><input type="checkbox" checked={draft.extras.includes(code)} onChange={(event) => update("extras", event.target.checked ? [...draft.extras, code] : draft.extras.filter((item) => item !== code))} className="accent-amber" />{label}</label>)}</div></fieldset>
        </div></details>
        <section className={panelClass}>{heading(4, t.review)}<div className="max-w-sm">{field(t.contingency, draft.contingencyPct, (value) => update("contingencyPct", value), { hint: t.reserveHelp })}</div>
          {error && <p role="alert" className="mt-4 rounded-xl border border-amber/40 bg-amber/10 p-3 text-sm text-amber">{error}</p>}
          <div className="mt-5 flex flex-wrap gap-3"><button type="submit" disabled={busy} className="min-h-12 rounded-full bg-amber px-7 font-semibold text-ink hover:bg-cream disabled:opacity-60">{busy ? t.calculating : t.calc}</button><button type="button" onClick={reset} className="min-h-12 rounded-full border border-cream/25 px-6 text-sm text-cream/85 hover:border-cream">{t.reset}</button></div>
        </section>
      </form>
      <aside id="calculator-results" className="scroll-mt-24 lg:sticky lg:top-24"><Result result={result} locale={locale} /></aside>
    </div>
  </div>;
}

function Result({ result, locale }: { result: EstimateResult | null; locale: Locale }) {
  const t = calculatorCopy[locale];
  if (!result) return <section className="rounded-2xl border border-cream/15 bg-glass p-6"><h2 className="font-display text-xl text-cream">{t.result}</h2><p className="mt-4 text-sm leading-relaxed text-cream/65">{t.before}</p></section>;
  const status = result.status === "complete" ? t.completeStatus : result.status === "partial" ? t.partialStatus : t.unavailableStatus;
  const categoryName = (code: string) => calculatorCategories.find(([id]) => id === code)?.[locale === "bn" ? 2 : 1] ?? code;
  const district = calculatorDistricts.find(([code]) => code === result.inputsSummary.districtCode);
  const areaUnitLabel = locale === "bn" ? "বর্গফুট" : "sqft";
  function printReport() {
    const originalTitle = document.title;
    const details = [...document.querySelectorAll<HTMLDetailsElement>("#calculator-report details")];
    const closed = details.filter((item) => !item.open);
    for (const item of closed) item.open = true;
    document.title = `niirman-construction-estimate-${new Date().toISOString().slice(0, 10)}-${locale}`;
    const restore = () => { for (const item of closed) item.open = false; document.title = originalTitle; window.removeEventListener("afterprint", restore); };
    window.addEventListener("afterprint", restore);
    window.print();
  }
  return <div id="calculator-report" className="space-y-5 rounded-2xl border border-cream/15 bg-shade p-5 sm:p-6">
    <div><p className="text-xs font-semibold tracking-widest text-amber uppercase">Niirman · {t.result}</p><h2 className="font-display mt-2 text-2xl text-cream">{status}</h2><p className="mt-2 text-sm text-cream/70">{t.disclaimer}</p></div>
    <dl className="grid grid-cols-2 gap-3 text-xs text-cream/70"><div><dt>{t.location}</dt><dd className="font-semibold text-cream">{district?.[locale === "bn" ? 2 : 1] ?? result.inputsSummary.districtCode}</dd></div><div><dt>{t.buildingType}</dt><dd className="font-semibold text-cream">{result.inputsSummary.buildingType === "residential" ? t.residential : t.commercial}</dd></div><div><dt>{t.scope}</dt><dd className="font-semibold text-cream">{result.inputsSummary.scope === "structure" ? t.structure : t.complete}</dd></div><div><dt>{t.floorCount}</dt><dd className="font-semibold text-cream">{money(String(result.inputsSummary.normalFloors), locale)}</dd></div></dl>
    <dl className="grid grid-cols-2 gap-3 rounded-xl border border-cream/10 bg-cream/5 p-4 text-sm">
      {[[t.plotArea, result.normalizedArea.plotSqft], [t.footprintArea, result.normalizedArea.footprintSqft], [t.floorArea, result.normalizedArea.normalGrossSqft], [t.specialArea, result.normalizedArea.specialGrossSqft], [t.totalGross, result.normalizedArea.totalGrossSqft]].map(([label, value]) => <div key={label}><dt className="text-cream/60">{label}</dt><dd className="mt-1 font-semibold text-cream">{plain(value, locale)} {areaUnitLabel}</dd></div>)}
    </dl>
    {result.status !== "unavailable" && <dl className="rounded-xl border border-amber/25 bg-amber/5 p-4 text-sm">
      <div className="flex justify-between gap-3"><dt>{t.knownSubtotal}</dt><dd>৳ {money(result.baseKnownSubtotalBDT ?? "0", locale)}</dd></div>
      <div className="mt-2 flex justify-between gap-3"><dt>{t.reserve}</dt><dd>৳ {money(result.contingencyBDT ?? "0", locale)}</dd></div>
      <div className="mt-3 flex justify-between gap-3 border-t border-cream/15 pt-3 text-lg font-semibold"><dt>{result.status === "complete" ? t.completeTotal : t.knownTotal}</dt><dd>৳ {money(result.knownTotalBDT ?? "0", locale)}</dd></div>
      {result.completeCostPerSqftBDT && <div className="mt-2 flex justify-between gap-3"><dt>{t.perSqft}</dt><dd>৳ {money(result.completeCostPerSqftBDT, locale)}</dd></div>}
    </dl>}
    <div className="grid grid-cols-2 gap-3 text-xs text-cream/70"><p>{t.rateVersion}: {result.rateBookVersion ?? t.notPublished}</p><p>{t.profileVersion}: {result.profileVersion ?? t.notPublished}</p>{result.rateAsOf && <p>{t.rateDate}: {result.rateAsOf.slice(0, 10)}</p>}</div>
    {result.warnings.length > 0 && <section className="rounded-xl border border-amber/30 bg-amber/10 p-4"><h3 className="font-semibold text-amber">{t.warning}</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-cream/85">{result.warnings.map((warning) => <li key={warning}>{localResultText(warning, locale)}</li>)}</ul></section>}
    <section><h3 className="font-display text-lg text-cream">{t.breakdown}</h3><div className="mt-3 space-y-2">{result.categories.map((category) => <details key={category.code} className="rounded-xl border border-cream/10 bg-cream/5 p-3"><summary className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium"><span>{locale === "bn" ? category.labelBn : category.labelEn}</span><span className="text-right text-cream/65">{category.costBDT !== null ? `৳ ${money(category.costBDT, locale)}` : category.status === "optional_excluded" ? t.optionalExcluded : t.noPrice}</span></summary><div className="mt-3 space-y-2 border-t border-cream/10 pt-3 text-xs text-cream/70">{category.reason && <p>{localResultText(category.reason, locale)}</p>}{category.items.map((item) => <div key={item.code} className="flex justify-between gap-3"><span>{locale === "bn" ? item.labelBn : item.labelEn} · {money(item.quantity, locale)} {item.unit}{item.mode === "COMPOSITE" ? ` · ${t.allowance}` : ""}</span><span className="shrink-0">৳ {money(item.costBDT, locale)}</span></div>)}</div></details>)}</div></section>
    {result.unpricedRequiredCategories.length > 0 && <section><h3 className="font-semibold text-cream">{t.exclusions}</h3><p className="mt-2 text-sm text-cream/70">{result.unpricedRequiredCategories.map(categoryName).join(", ")}</p></section>}
    {result.materialsSummary.length > 0 && <section><h3 className="font-semibold text-cream">{t.materials}</h3><ul className="mt-2 space-y-1 text-sm text-cream/70">{result.materialsSummary.map((item) => <li key={item.code}>{locale === "bn" ? item.labelBn : item.labelEn}: {money(item.quantity, locale)} {item.unit}</li>)}</ul></section>}
    <details className="rounded-xl border border-cream/10 p-3"><summary className="cursor-pointer font-semibold text-cream">{t.assumption}</summary><ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-cream/70">{result.assumptions.map((assumption) => <li key={assumption}>{localResultText(assumption, locale)}</li>)}</ul></details>
    <p className="text-xs text-cream/55">{t.source}</p>
    <div className="calc-actions flex flex-wrap gap-2"><button type="button" onClick={printReport} className="min-h-11 rounded-full bg-amber px-5 text-sm font-semibold text-ink">{t.print}</button><Link href="/contact" className="flex min-h-11 items-center rounded-full border border-cream/25 px-5 text-sm text-cream">{t.discuss}</Link><Link href="/products" className="flex min-h-11 items-center rounded-full border border-cream/25 px-5 text-sm text-cream">{t.shop}</Link></div><p className="calc-actions text-xs text-cream/55">{t.printHint}</p>
  </div>;
}
