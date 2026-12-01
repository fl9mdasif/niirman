import { describe, expect, it } from "vitest";
import { bdPhoneSchema, orderLeadSchema, type OrderLeadInput } from "./index";

const valid: OrderLeadInput = {
  type: "order",
  productId: "p-1",
  productName: "Placeholder cement",
  fullName: "Test Customer",
  phone: "01712-345678",
  district: "Chuadanga",
  address: "Test address, Chuadanga",
  quantity: 50,
  unit: "bag",
  turnstileToken: "test-token",
};

describe("bdPhoneSchema", () => {
  it.each(["01712345678", "+8801712345678", "8801712345678", "01712 345 678"])("accepts %s", (phone) => {
    expect(bdPhoneSchema.safeParse(phone).success).toBe(true);
  });

  it.each(["0171234567", "01212345678", "1712345678", "phone"])("rejects %s", (phone) => {
    expect(bdPhoneSchema.safeParse(phone).success).toBe(false);
  });
});

describe("orderLeadSchema", () => {
  it("accepts a complete lead and normalises the phone", () => {
    const lead = orderLeadSchema.parse(valid);
    expect(lead.phone).toBe("01712345678");
    expect(lead.whatsapp).toBeUndefined();
  });

  it("copies the phone to WhatsApp when the box is ticked", () => {
    const lead = orderLeadSchema.parse({ ...valid, whatsappSameAsPhone: true });
    expect(lead.whatsapp).toBe("01712345678");
  });

  it("treats empty optional fields as missing", () => {
    const lead = orderLeadSchema.parse({ ...valid, whatsapp: "", preferredDate: "", note: "" });
    expect(lead.preferredDate).toBeUndefined();
    expect(lead.note).toBeUndefined();
  });

  it("rejects a filled honeypot field", () => {
    expect(orderLeadSchema.safeParse({ ...valid, website: "spam.example" }).success).toBe(false);
  });

  it("rejects a missing phone, address or Turnstile token", () => {
    for (const field of ["phone", "address", "turnstileToken"] as const) {
      const { [field]: _removed, ...rest } = valid;
      expect(orderLeadSchema.safeParse(rest).success).toBe(false);
    }
  });
});
