import { Router } from "express";
import { inquiryLeadSchema, orderLeadSchema } from "@niirman/shared";
import { db } from "../db";

export const leads = Router();

leads.post("/leads", async (req, res, next) => {
  const result = orderLeadSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ ok: false, issues: result.error.issues.map(({ path, message }) => ({ path, message })) });
    return;
  }

  // TODO: verify result.data.turnstileToken with Cloudflare before storing.
  // Only pick the fields the OrderLead table actually has: `type` and the (always-empty)
  // honeypot `website` are part of the input schema but aren't columns, and Prisma rejects
  // any extra key outright.
  const { productId, productName, fullName, phone, whatsapp, district, address, quantity, unit, preferredDate, note } =
    result.data;
  const lead = { productId, productName, fullName, phone, whatsapp, district, address, quantity, unit, preferredDate, note };

  try {
    if (db) {
      await db.orderLead.create({ data: lead });
      res.status(201).json({ ok: true, stored: true });
      return;
    }
    // No database yet: say the lead was received but not stored, so the caller is honest with the visitor.
    console.info("Order lead received (not stored, no database):", lead.productName, lead.district);
    res.status(202).json({ ok: true, stored: false });
  } catch (error) {
    next(error);
  }
});

// A general "send us a message" request from the Contact page. Separate from /leads
// (order leads) so neither route's validation or storage can affect the other.
leads.post("/leads/inquiry", async (req, res, next) => {
  const result = inquiryLeadSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ ok: false, issues: result.error.issues.map(({ path, message }) => ({ path, message })) });
    return;
  }

  // TODO: verify result.data.turnstileToken with Cloudflare before storing.
  const { fullName, phone, email, subject, message } = result.data;
  const lead = { fullName, phone, email, subject, message };

  try {
    if (db) {
      await db.inquiryLead.create({ data: lead });
      res.status(201).json({ ok: true, stored: true });
      return;
    }
    console.info("Inquiry lead received (not stored, no database):", lead.subject, lead.fullName);
    res.status(202).json({ ok: true, stored: false });
  } catch (error) {
    next(error);
  }
});
