import { describe, expect, it } from "vitest";
import { calculatorInputSchema, parseDecimalInput, profileSchema, rateBookSchema } from "./calculator";
import { calculateArea, estimateConstruction } from "./calculator-engine";

const baseInput = {
  locale: "en" as const, districtCode: "CHUADANGA",
  area: { mode: "plot" as const, plot: { value: "5", unit: "decimal" as const }, footprint: { basis: "coverage" as const, percentage: "60" }, normalFloors: 3, specialFloors: [] },
  building: { type: "residential" as const, structure: "rcc" as const, foundation: "unknown" as const, finish: "standard" as const, scope: "complete" as const },
  rooms: { bedrooms: null, bathrooms: null, kitchens: null }, extras: [], contingencyPct: "5", displayCurrency: "BDT" as const,
};
const input = calculatorInputSchema.parse(baseInput);

describe("area and input", () => {
  it("normalizes Bangla digits and rejects ambiguous decimals", () => {
    expect(parseDecimalInput("১,২৩৪.৫০")).toBe("1234.50");
    expect(parseDecimalInput("12,34")).toBeNull();
    expect(parseDecimalInput("1e4")).toBeNull();
    expect(parseDecimalInput("Infinity")).toBeNull();
  });
  it("uses consistent Bangladesh units and counts G+2 only once", () => {
    const measured = calculateArea(input);
    expect(measured.plot?.toString()).toBe("2178");
    expect(measured.footprint?.toString()).toBe("1306.8");
    expect(measured.total.toString()).toBe("3920.4");
    expect(calculateArea(calculatorInputSchema.parse({ ...baseInput, area: { ...baseInput.area, plot: { value: "100", unit: "decimal" } } })).plot?.toString()).toBe("43560");
    expect(calculateArea(calculatorInputSchema.parse({ ...baseInput, area: { ...baseInput.area, plot: { value: "20", unit: "katha" } } })).plot?.toString()).toBe("14400");
    expect(calculateArea(calculatorInputSchema.parse({ ...baseInput, area: { ...baseInput.area, plot: { value: "1", unit: "sqm" } } })).plot?.toDecimalPlaces(10).toString()).toBe("10.7639104167");
  });
  it("uses known gross area directly and rejects an impossible footprint", () => {
    const known = calculatorInputSchema.parse({ ...baseInput, area: { mode: "knownGrossArea", gross: { value: "1000", unit: "sqft" }, normalFloors: 3, specialFloors: [] } });
    expect(calculateArea(known).total.toString()).toBe("1000");
    const rectangle = calculatorInputSchema.parse({ ...baseInput, area: { mode: "dimensions", length: "40", width: "50", unit: "ft", footprint: { basis: "coverage", percentage: "60" }, normalFloors: 1, specialFloors: [] } });
    expect(calculateArea(rectangle).plot?.toString()).toBe("2000");
    const invalid = calculatorInputSchema.parse({ ...baseInput, area: { ...baseInput.area, footprint: { basis: "explicit", area: { value: "3000", unit: "sqft" } } } });
    expect(() => calculateArea(invalid)).toThrow(/footprint/i);
  });
});

const item = (code: string, category: string, unitRateBDT: string, unit: string) => ({
  code, category, labelEn: code, labelBn: `পরীক্ষা ${code}`, spec: "TEST FIXTURE ONLY", unit, unitRateBDT, mode: "ITEMIZED" as const,
  includes: { materials: category !== "labour" && category !== "logistics", labour: category === "labour", equipment: false, transport: category === "logistics", tax: false, waste: false },
  sourceRef: "Synthetic test fixture, never publish", sourceDate: "2026-01-01",
});
const book = rateBookSchema.parse({ version: "TEST-ONLY", districtCode: "CHUADANGA", effectiveAt: "2026-01-01T00:00:00.000Z", reviewAt: "2027-01-01T00:00:00.000Z", items: [
  item("rod", "structure", "90", "kg"), item("cement", "structure", "500", "bag"), item("bricks", "masonry", "12", "piece"), item("sand", "masonry", "50", "cft"), item("stone", "structure", "150", "cft"), item("labour", "labour", "800", "day"), item("delivery", "logistics", "10000", "trip"),
] });
const rule = (itemCode: string, coefficient: string, driver: "grossSqft" | "fixed" = "grossSqft", packSize: string | null = null) => ({ itemCode, workPackage: itemCode, driver, coefficient, wastePct: "0", packSize });
const profile = profileSchema.parse({
  version: "TEST-ONLY", rateBookVersion: "TEST-ONLY", districtCode: "CHUADANGA", buildingType: "residential", structure: "rcc", foundation: "shallow", finish: "standard", scope: "complete",
  floorMin: 1, floorMax: 10, areaMinSqft: "100", areaMaxSqft: "10000", effectiveAt: "2026-01-01T00:00:00.000Z", reviewAt: "2027-01-01T00:00:00.000Z",
  engineerApproval: "Synthetic test reviewer", referenceBOQ: "Synthetic fixture only", rules: [rule("rod", "4"), rule("cement", "0.4", "grossSqft", "1"), rule("bricks", "8"), rule("sand", "1.5"), rule("stone", "1"), rule("labour", "100", "fixed"), rule("delivery", "2", "fixed")],
});

describe("cost engine", () => {
  const testInput = calculatorInputSchema.parse({ ...baseInput, area: { mode: "knownGrossArea", gross: { value: "1000", unit: "sqft" }, normalFloors: 1, specialFloors: [] }, building: { ...baseInput.building, foundation: "shallow" } });
  it("reconciles the synthetic itemized fixture but marks missing categories partial", () => {
    const result = estimateConstruction(testInput, book, profile);
    expect(result.baseKnownSubtotalBDT).toBe("981000.00");
    expect(result.contingencyBDT).toBe("49050.00");
    expect(result.knownTotalBDT).toBe("1030050.00");
    expect(result.status).toBe("partial");
    expect(result.completeTotalBDT).toBeNull();
    expect(result.completeCostPerSqftBDT).toBeNull();
    expect(result.unpricedRequiredCategories).toContain("foundation");
  });
  it("rounds purchase packs once and never adds materials summary twice", () => {
    const result = estimateConstruction(testInput, book, profile);
    expect(result.materialsSummary.find((line) => line.code === "cement")?.quantity).toBe("400.0000");
    const small = calculatorInputSchema.parse({ ...baseInput, area: { mode: "knownGrossArea", gross: { value: "10.1", unit: "sqft" }, normalFloors: 1, specialFloors: [] }, contingencyPct: "0" });
    const cementOnly = { ...profile, rules: [rule("cement", "1", "grossSqft", "1")] };
    expect(estimateConstruction(small, book, cementOnly).categories.find((cat) => cat.code === "structure")?.items[0]?.quantity).toBe("11.0000");
  });
  it("keeps area visible with no approved pricing", () => {
    const result = estimateConstruction(input, null, null);
    expect(result.status).toBe("unavailable");
    expect(result.normalizedArea.totalGrossSqft).toBe("3920.4000");
    expect(result.completeTotalBDT).toBeNull();
  });
});
