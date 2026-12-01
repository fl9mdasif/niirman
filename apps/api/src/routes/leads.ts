import { Router } from "express";
import { orderLeadSchema } from "@niirman/shared";

export const leads = Router();

leads.post("/leads", (req, res) => {
  const result = orderLeadSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ ok: false, issues: result.error.issues.map(({ path, message }) => ({ path, message })) });
    return;
  }

  // TODO: verify result.data.turnstileToken with Cloudflare, then store the lead and notify the team.
  // Until then the lead is only validated and logged, so say so in the response.
  console.info("Order lead received (not stored yet):", result.data.productName, result.data.district);
  res.status(202).json({ ok: true, stored: false });
});
