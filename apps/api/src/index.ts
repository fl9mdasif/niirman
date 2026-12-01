import express, { type ErrorRequestHandler } from "express";
import { admin } from "./routes/admin";
import { catalog } from "./routes/catalog";
import { leads } from "./routes/leads";

const port = Number(process.env.PORT ?? 4000);
/** The web app's origin, allowed to call this API from the browser. */
const webOrigin = process.env.WEB_ORIGIN ?? "http://localhost:3000";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "20kb" }));

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", webOrigin);
  res.setHeader("Vary", "Origin");
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "GET, POST");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.sendStatus(204);
    return;
  }
  next();
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});
app.use(catalog);
app.use(leads);
// /admin/* — called only by apps/web's own server (see admin-auth.ts), never the browser.
app.use(admin);

app.use((_req, res) => {
  res.status(404).json({ ok: false, error: "Not found" });
});

const onError: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ ok: false, error: "Server error" });
};
app.use(onError);

app.listen(port, () => {
  console.info(`API listening on http://localhost:${port}`);
});
