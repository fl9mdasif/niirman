import { appendFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import express, { type ErrorRequestHandler } from "express";
import { closeDb, db, resetDb } from "./db";
import { describeError, isTransient, sandboxHint } from "./db-resilience";
import { admin } from "./routes/admin";
import { catalog } from "./routes/catalog";
import { leads } from "./routes/leads";
import { sales } from "./routes/sales";
import { calculator } from "./routes/calculator";

const port = Number(process.env.PORT ?? 4000);
/** The web app's origin, allowed to call this API from the browser. */
const webOrigin = process.env.WEB_ORIGIN ?? "http://localhost:3000";

const app = express();
app.disable("x-powered-by");
app.use("/admin/calculator", express.json({ limit: "256kb" }));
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

// Answers "can this process reach the database right now?" without leaking anything secret.
app.get("/health/db", async (_req, res) => {
  if (!db) { res.json({ ok: true, database: "not configured" }); return; }
  const started = Date.now();
  try {
    await db.$queryRaw`SELECT 1`;
    res.json({ ok: true, ms: Date.now() - started });
  } catch (error) {
    const { name, code } = describeError(error);
    const hint = sandboxHint(error);
    if (isTransient(error) && !hint) resetDb();
    res.status(503).json({ ok: false, name, code, hint, ms: Date.now() - started });
  }
});
app.use(catalog);
app.use(leads);
// /admin/* — called only by apps/web's own server (see admin-auth.ts), never the browser.
app.use(admin);
app.use(sales);
app.use(calculator);

app.use((_req, res) => {
  res.status(404).json({ ok: false, error: "Not found" });
});

const errorLog = fileURLToPath(new URL("../logs/api-errors.log", import.meta.url));

/** One line per failure, on screen and in a file, so the real cause is never lost in a terminal. */
async function logFailure(method: string, path: string, error: unknown) {
  const { name, code, message } = describeError(error);
  const hint = sandboxHint(error);
  const line = `${new Date().toISOString()} ${method} ${path} ${name}${code ? ` ${code}` : ""}: ${message}${hint ? ` | HINT: ${hint}` : ""}`;
  console.error(line);
  await mkdir(fileURLToPath(new URL("../logs/", import.meta.url)), { recursive: true });
  await appendFile(errorLog, `${line}\n`);
}

const onError: ErrorRequestHandler = (error, req, res, _next) => {
  void logFailure(req.method, req.path, error).catch(() => undefined);
  const hint = sandboxHint(error);
  if (hint) {
    res.status(503).json({ ok: false, error: hint });
    return;
  }
  if (isTransient(error)) {
    // The connection died (Neon suspends idle databases). Build a fresh client; the next request works.
    resetDb();
    res.status(503).setHeader("Retry-After", "1").json({ ok: false, error: "Database is reconnecting, try again" });
    return;
  }
  res.status(500).json({ ok: false, error: "Server error" });
};
app.use(onError);

const server = app.listen(port, () => {
  console.info(`API listening on http://localhost:${port}`);
  // Say now, at startup, whether the database is reachable, instead of letting every page fail later.
  if (!db) return;
  const started = Date.now();
  void db.$queryRaw`SELECT 1`
    .then(() => console.info(`Database connection OK (${Date.now() - started} ms)`))
    .catch((error: unknown) => {
      const { code, message } = describeError(error);
      console.error(`DATABASE UNREACHABLE${code ? ` ${code}` : ""}: ${message}`);
      const hint = sandboxHint(error);
      if (hint) console.error(`HINT: ${hint}`);
    });
});

function shutdown() {
  server.close();
  void closeDb().finally(() => process.exit(0));
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
