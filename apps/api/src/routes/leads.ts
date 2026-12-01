import { Router } from "express";
import { orderLeadSchema } from "@niirman/shared";
import { db } from "../db";

export const leads = Router();

leads.post("/leads", async (req, res, next) => {
  const result = orderLeadSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ ok: false, issues: result.error.issues.map(({ path, message }) => ({ path, message })) });
    return;
  }

  // TODO: verify result.data.turnstileToken with Cloudflare before storing.
  const { turnstileToken: _token, ...lead } = result.data;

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
