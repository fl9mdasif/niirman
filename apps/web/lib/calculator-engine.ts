import Decimal from "decimal.js";
import {
  calculatorCategories,
  type CalculatorInput,
  type CalculatorProfileInput,
  type CalculatorRateBookInput,
  type CategoryCode,
  type EstimateCategory,
  type EstimateResult,
} from "./calculator";

const D = Decimal;
const zero = new D(0);
const hundred = new D(100);
const areaFactors: Record<string, string> = {
  sqft: "1", sqm: "10.7639104167097", decimal: "435.6", katha: "720", bigha: "14400", acre: "43560",
};

function area(value: string, unit: string) { return new D(value).mul(areaFactors[unit] ?? "1"); }
function fixed(value: Decimal, places = 2) { return value.toDecimalPlaces(places, D.ROUND_HALF_UP).toFixed(places); }

export class CalculatorInputError extends Error {}

export function calculateArea(input: CalculatorInput) {
  const source = input.area;
  let plot: Decimal | null = null;
  let footprint: Decimal | null = null;
  let normal: Decimal;
  let special = zero;
  let floors: number;

  if (source.mode === "plot" || source.mode === "dimensions") {
    plot = source.mode === "plot"
      ? area(source.plot.value, source.plot.unit)
      : new D(source.length).mul(source.width).mul(source.unit === "m" ? new D("10.7639104167097") : new D(1));
    footprint = source.footprint.basis === "explicit"
      ? area(source.footprint.area.value, source.footprint.area.unit)
      : plot.mul(source.footprint.percentage).div(hundred);
    if (footprint.gt(plot)) throw new CalculatorInputError(input.locale === "bn" ? "নির্মিত আয়তন জমির আয়তনের বেশি হতে পারে না। ব্যতিক্রমী নকশার জন্য প্রকৌশলীর পরামর্শ নিন।" : "Built-up footprint cannot exceed plot area. Ask an engineer about exceptional projections.");
    floors = source.normalFloors;
    normal = footprint.mul(floors);
    special = source.specialFloors.reduce((sum, floor) => sum.add(area(floor.area.value, floor.area.unit)), zero);
  } else if (source.mode === "knownGrossArea") {
    normal = area(source.gross.value, source.gross.unit);
    floors = source.normalFloors;
    footprint = normal.div(floors);
    special = source.specialFloors.reduce((sum, floor) => sum.add(area(floor.area.value, floor.area.unit)), zero);
  } else {
    const normalRows = source.floors.filter((floor) => floor.kind === "normal");
    floors = normalRows.length;
    normal = normalRows.reduce((sum, floor) => sum.add(area(floor.area.value, floor.area.unit)), zero);
    special = source.floors.filter((floor) => floor.kind !== "normal").reduce((sum, floor) => sum.add(area(floor.area.value, floor.area.unit)), zero);
    footprint = normalRows.reduce<Decimal | null>((largest, floor) => {
      const value = area(floor.area.value, floor.area.unit);
      return largest === null || value.gt(largest) ? value : largest;
    }, null);
  }
  if (normal.add(special).gt("100000000")) throw new CalculatorInputError(input.locale === "bn" ? "আয়তন ক্যালকুলেটরের সীমা ছাড়িয়েছে। প্রকৌশলীর পরিমাপভিত্তিক হিসাব নিন।" : "Area exceeds the calculator limit. Ask an engineer for a measured estimate.");
  return { plot, footprint, normal, special, total: normal.add(special), floors };
}

const structureRequired: CategoryCode[] = ["site", "foundation", "structure", "labour", "equipment", "logistics"];
const completeRequired: CategoryCode[] = [...structureRequired, "masonry", "plaster", "roof", "flooring", "openings", "electrical", "plumbing", "sanitary", "kitchen", "paint"];

export function estimateConstruction(input: CalculatorInput, book: CalculatorRateBookInput | null, profile: CalculatorProfileInput | null): EstimateResult {
  const bn = input.locale === "bn";
  const measured = calculateArea(input);
  const normalizedArea = {
    plotSqft: measured.plot ? fixed(measured.plot, 4) : null,
    footprintSqft: measured.footprint ? fixed(measured.footprint, 4) : null,
    normalGrossSqft: fixed(measured.normal, 4),
    specialGrossSqft: fixed(measured.special, 4),
    totalGrossSqft: fixed(measured.total, 4),
  };
  const required = input.building.scope === "structure" ? structureRequired : completeRequired;
  const selected = new Set<CategoryCode>([...required, ...input.extras]);
  const warnings: string[] = [];
  const assumptions = bn ? [
    "এটি মোট নির্মিত আয়তন। আপনার দেওয়া আয়তনে প্রযোজ্য সিঁড়ি, দেয়াল ও ঢাকা সাধারণ অংশ অন্তর্ভুক্ত থাকা উচিত।",
    "১ কাঠা = ৭২০ বর্গফুট ও ১ বিঘা = ১৪,৪০০ বর্গফুট ধরা হয়েছে; প্রকৃত জমির মাপে দলিল/জরিপ প্রাধান্য পাবে।",
    "কভারেজ বাজেটের অনুমান; ছাড়, FAR বা ভবন নির্মাণের অনুমোদন নয়।",
  ] : [
    "Area is gross built-up area. Stairs, walls and covered common areas should be included in supplied areas.",
    "Katha = 720 sqft and bigha = 14,400 sqft; local deed/survey measurements take precedence.",
    "Coverage is a budgeting assumption, not a setback, FAR or building approval.",
  ];
  if (input.area.mode === "knownGrossArea") assumptions.push(bn ? "জানা মোট আয়তন সব সাধারণ তলার মোট; তলার সংখ্যা দিয়ে আবার গুণ করা হয়নি।" : "Known gross area is the total for all normal floors and is not multiplied by floor count again.");
  if (input.building.foundation === "unknown") warnings.push(bn ? "ভিত্তি ও মাটির অবস্থা জানা নেই; সম্পূর্ণ প্রকল্পের হিসাব দেওয়া যাবে না।" : "Foundation and soil conditions are unknown; this cannot be a complete project estimate.");
  if (measured.special.gt(0)) warnings.push(bn ? "বিশেষ তলার জন্য আলাদা অনুমোদিত দরের নিয়ম প্রয়োজন।" : "Special floor areas require a separately approved pricing profile.");
  if (!book) warnings.push(bn ? "এই জেলার জন্য বর্তমান অনুমোদিত দরতালিকা প্রকাশিত নেই।" : "No published, current rate book exists for this district.");
  if (!profile) warnings.push(bn ? "এই ভবনের জন্য অনুমোদিত পরিমাণের নিয়ম নেই।" : "No approved quantity profile supports this building scenario.");

  const categoryMap = new Map<CategoryCode, EstimateCategory>(calculatorCategories.map(([code, labelEn, labelBn]) => [code, {
    code, labelEn, labelBn,
    status: selected.has(code) ? "not_estimated" : "optional_excluded",
    reason: selected.has(code) ? bn ? "অনুমোদিত পরিমাণ ও দর নেই।" : "No approved quantity and rate are available." : bn ? "নির্বাচিত কাজের পরিধির বাইরে।" : "Outside the selected work scope.",
    costBDT: null, items: [],
  }]));
  const unpriced = new Set<CategoryCode>();
  if (book && profile) {
    const rates = new Map(book.items.map((item) => [item.code, item]));
    const grouped = new Map<string, { rate: (typeof book.items)[number]; quantity: Decimal; packSize: Decimal | null; note?: string }>();
    const missingDrivers = new Set<CategoryCode>();
    const packageModes = new Map<string, string>();
    for (const rule of profile.rules) {
      const rate = rates.get(rule.itemCode);
      if (!rate) continue;
      const priorMode = packageModes.get(rule.workPackage);
      if (priorMode && priorMode !== rate.mode) throw new CalculatorInputError(`Overlapping itemized and composite costs in ${rule.workPackage}`);
      packageModes.set(rule.workPackage, rate.mode);
      const driver = rule.driver === "grossSqft" ? measured.total
        : rule.driver === "footprintSqft" || rule.driver === "roofSqft" ? measured.footprint
        : rule.driver === "plotSqft" ? measured.plot
        : rule.driver === "bathrooms" ? input.rooms.bathrooms === null ? null : new D(input.rooms.bathrooms)
        : rule.driver === "kitchens" ? input.rooms.kitchens === null ? null : new D(input.rooms.kitchens)
        : new D(1);
      if (driver === null) { missingDrivers.add(rate.category as CategoryCode); continue; }
      const raw = driver.mul(rule.coefficient).mul(new D(1).add(new D(rule.wastePct).div(hundred)));
      const existing = grouped.get(rule.itemCode);
      if (existing) {
        if (existing.packSize?.toString() !== (rule.packSize ?? null)?.toString()) throw new CalculatorInputError(`Inconsistent pack size for ${rule.itemCode}`);
        existing.quantity = existing.quantity.add(raw);
      } else grouped.set(rule.itemCode, { rate, quantity: raw, packSize: rule.packSize ? new D(rule.packSize) : null, note: rule.note });
    }
    for (const [code, line] of grouped) {
      const category = categoryMap.get(line.rate.category as CategoryCode);
      if (!category || !selected.has(category.code)) continue;
      const quantity = line.packSize ? line.quantity.div(line.packSize).ceil().mul(line.packSize) : line.quantity;
      const cost = quantity.mul(line.rate.unitRateBDT).toDecimalPlaces(2, D.ROUND_HALF_UP);
      category.items.push({ code, labelEn: line.rate.labelEn, labelBn: line.rate.labelBn, quantity: fixed(quantity, 4), unit: line.rate.unit, unitRateBDT: fixed(new D(line.rate.unitRateBDT)), costBDT: fixed(cost), mode: line.rate.mode, note: line.note });
    }
    for (const category of categoryMap.values()) {
      if (!selected.has(category.code) || category.code === "reserve") continue;
      if (category.items.length === 0 || missingDrivers.has(category.code)) {
        category.reason = missingDrivers.has(category.code) ? bn ? "প্রয়োজনীয় মাপ বা ঘরের সংখ্যা নেই।" : "Required measurements or room counts are missing." : bn ? "অনুমোদিত উপকরণ/দরের তথ্য অসম্পূর্ণ।" : "Approved item/rate coverage is missing.";
        if (category.items.length > 0) category.costBDT = fixed(category.items.reduce((sum, item) => sum.add(item.costBDT), zero));
        continue;
      }
      category.status = category.items.some((item) => item.mode === "COMPOSITE") ? "allowance" : "included";
      category.reason = category.status === "allowance" ? bn ? "সমন্বিত কাজের বরাদ্দ; কাঁচামালের পরিমাণ অনুমান করা হয়নি।" : "Installed work allowance; raw material quantities are not inferred." : undefined;
      category.costBDT = fixed(category.items.reduce((sum, item) => sum.add(item.costBDT), zero));
    }
  }
  for (const code of selected) {
    if (code !== "reserve" && categoryMap.get(code)?.status === "not_estimated") unpriced.add(code);
  }
  if (input.building.foundation === "unknown") unpriced.add("foundation");
  if (measured.special.gt(0)) unpriced.add("structure");
  const base = [...categoryMap.values()].reduce((sum, category) => sum.add(category.costBDT ?? 0), zero);
  const reserve = base.mul(input.contingencyPct).div(hundred).toDecimalPlaces(2, D.ROUND_HALF_UP);
  const reserveCategory = categoryMap.get("reserve")!;
  reserveCategory.status = base.gt(0) ? "included" : "not_estimated";
  reserveCategory.reason = base.gt(0) ? bn ? "পরিবর্তনযোগ্য অতিরিক্ত বরাদ্দ, জানা খরচের ওপর একবার যোগ করা হয়েছে।" : "Editable budget reserve, calculated once on known costs." : bn ? "জানা মূল খরচ না থাকায় বরাদ্দের হিসাব হয়নি।" : "No priced base cost exists for a reserve calculation.";
  reserveCategory.costBDT = base.gt(0) ? fixed(reserve) : null;
  const complete = Boolean(book && profile && base.gt(0) && unpriced.size === 0 && input.building.foundation !== "unknown" && measured.special.eq(0));
  const materialsSummary = [...categoryMap.values()].flatMap((category) => category.items)
    .filter((item) => item.mode === "ITEMIZED" && book?.items.find((rate) => rate.code === item.code)?.includes.materials)
    .map((item) => ({ code: item.code, labelEn: item.labelEn, labelBn: item.labelBn, quantity: item.quantity, unit: item.unit }));
  return {
    status: complete ? "complete" : base.gt(0) ? "partial" : "unavailable",
    inputsSummary: { districtCode: input.districtCode, buildingType: input.building.type, structure: input.building.structure, foundation: input.building.foundation, finish: input.building.finish, scope: input.building.scope, normalFloors: measured.floors, contingencyPct: input.contingencyPct },
    normalizedArea,
    rateBookVersion: book?.version ?? null,
    rateAsOf: book?.effectiveAt ?? null,
    profileVersion: profile?.version ?? null,
    assumptions, warnings,
    categories: [...categoryMap.values()], materialsSummary,
    baseKnownSubtotalBDT: base.gt(0) ? fixed(base) : null, contingencyBDT: base.gt(0) ? fixed(reserve) : null, knownTotalBDT: base.gt(0) ? fixed(base.add(reserve)) : null,
    completeTotalBDT: complete ? fixed(base.add(reserve)) : null,
    completeCostPerSqftBDT: complete ? fixed(base.add(reserve).div(measured.total)) : null,
    rangeBDT: null,
    unpricedRequiredCategories: [...unpriced],
    excludedCategories: calculatorCategories.map(([code]) => code).filter((code) => !selected.has(code) && code !== "reserve"),
  };
}
