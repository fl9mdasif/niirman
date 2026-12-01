// Compresses the renders in ../../assets into web-sized WebPs in public/. Run: pnpm --filter web frames
//
// Resizing and encoding happen in an installed Chrome or Edge (headless): good resampling,
// fast, and no native Node module. Set CHROME_PATH if neither is in its usual place.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assets = path.resolve(root, "../../assets");
const source = path.join(assets, "frames_30fps_2k_jpg_q1");
const timeline = JSON.parse(await readFile(path.join(root, "lib/timeline.json"), "utf8"));
const publicDir = path.join(root, "public");

// Keep the sizes in step with FRAME_SIZE in lib/chapters.ts.
const HD = { width: 1920, height: 1080, quality: 0.82 };
const MOBILE = { width: 900, height: 1600, quality: 0.8 };
// Phones show the opening shot whole, as a wider (square) slice that holds the entire villa.
const MOBILE_OPENING = { width: 1600, height: 1600, quality: 0.8 };
// The source renders are 2560x1440 (2K).
const SOURCE_WIDTH = 2560;
const SOURCE_HEIGHT = 1440;

/** Same interpolation as focusAt() in lib/chapters.ts. */
function focusAt(frame) {
  const keys = timeline.focus;
  const next = keys.findIndex(([f]) => f >= frame);
  let x;
  if (next === -1) x = keys.at(-1)[1];
  else if (next === 0) x = keys[0][1];
  else {
    const [f0, x0] = keys[next - 1];
    const [f1, x1] = keys[next];
    x = x0 + (x1 - x0) * ((frame - f0) / (f1 - f0));
  }
  const half = timeline.mobileCropWidth / 2;
  return Math.min(1 - half, Math.max(half, x));
}

// Every output file, with where its pixels come from. All output is WebP.
const jobs = [
  { out: "hero-main.webp", from: "/hero", width: 2752, height: 1536, quality: 0.86 },
  { out: "hero-main-1400.webp", from: "/hero", width: 1400, height: 781, quality: 0.84 },
];
for (let n = timeline.first; n <= timeline.last; n++) {
  const from = `/frame/${n}`;
  const name = `${String(n).padStart(4, "0")}.webp`;
  const w = Math.round(SOURCE_WIDTH * timeline.mobileCropWidth);
  const x = Math.min(SOURCE_WIDTH - w, Math.max(0, Math.round(focusAt(n) * SOURCE_WIDTH - w / 2)));
  jobs.push({ out: `frames/hd/${name}`, from, ...HD });
  if (n < timeline.cuts[0]) {
    const { openingCrop } = timeline;
    const crop = [openingCrop.x * SOURCE_WIDTH, 0, openingCrop.width * SOURCE_WIDTH, SOURCE_HEIGHT].map(Math.round);
    jobs.push({ out: `frames/mobile/${name}`, from, crop, ...MOBILE_OPENING });
  } else {
    jobs.push({ out: `frames/mobile/${name}`, from, crop: [x, 0, w, SOURCE_HEIGHT], ...MOBILE });
  }
}

const browser = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((candidate) => candidate && existsSync(candidate));
if (!browser) throw new Error("Chrome or Edge was not found. Set CHROME_PATH to its executable.");

/** Runs inside the browser: takes jobs one by one until none are left. */
async function work(jobs) {
  let next = 0;
  const one = async () => {
    for (let index = next++; index < jobs.length; index = next++) {
      const job = jobs[index];
      const response = await fetch(job.from);
      if (!response.ok) throw new Error(`Missing source ${job.from}`);
      const blob = await response.blob();
      const options = { resizeWidth: job.width, resizeHeight: job.height, resizeQuality: "high" };
      const bitmap = job.crop ? await createImageBitmap(blob, ...job.crop, options) : await createImageBitmap(blob, options);
      const canvas = new OffscreenCanvas(job.width, job.height);
      canvas.getContext("2d", { alpha: false }).drawImage(bitmap, 0, 0);
      bitmap.close();
      const body = await canvas.convertToBlob({ type: "image/webp", quality: job.quality });
      const saved = await fetch(`/save/${index}`, { method: "POST", body });
      if (!saved.ok) throw new Error(`Could not save ${job.out}`);
    }
  };
  await Promise.all(Array.from({ length: 6 }, one));
}

// Always rebuild from scratch, so frames from an earlier render (JPEG or WebP) can never linger.
for (const old of ["desktop", "uhd", "hd", "mobile"]) await rm(path.join(publicDir, "frames", old), { recursive: true, force: true });
for (const dir of ["hd", "mobile"]) await mkdir(path.join(publicDir, "frames", dir), { recursive: true });
for (const stale of ["hero-main.jpg", "hero-main-1400.jpg"]) await rm(path.join(publicDir, stale), { force: true });

// A local-only server hands the browser its sources and receives the results.
const server = createServer(async (request, response) => {
  try {
    const [, kind, id] = request.url.split("/");
    if (request.method === "POST" && kind === "save" && jobs[id]) {
      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      await writeFile(path.join(publicDir, jobs[id].out), Buffer.concat(chunks));
      return response.end();
    }
    if (kind === "hero") return response.end(await readFile(path.join(assets, "images/hero-main.png")));
    if (kind === "frame" && /^\d+$/.test(id)) {
      return response.end(await readFile(path.join(source, `frame_${id.padStart(6, "0")}.jpg`)));
    }
    if (request.url === "/") return response.setHeader("content-type", "text/html").end("<!doctype html><title>frames</title>");
    response.writeHead(404).end();
  } catch (error) {
    console.error(error.message);
    response.writeHead(500).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}/`;

const profile = await mkdtemp(path.join(tmpdir(), "niirman-frames-"));
const child = spawn(browser, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", origin], {
  stdio: ["ignore", "ignore", "pipe"],
});

try {
  // The browser prints its debugging port on stderr.
  const port = await new Promise((resolve, reject) => {
    let log = "";
    child.stderr.on("data", (data) => {
      log += data;
      const match = log.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//);
      if (match) resolve(match[1]);
    });
    child.on("exit", () => reject(new Error("The browser closed before it was ready.")));
  });
  let page;
  for (let i = 0; i < 50 && !page; i++) {
    const targets = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json());
    page = targets.find((t) => t.type === "page" && t.url === origin);
    if (!page) await new Promise((r) => setTimeout(r, 200));
  }
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));
  const reply = new Promise((resolve, reject) => {
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      if (message.id === 1) resolve(message);
    };
    socket.onclose = () => reject(new Error("Lost the connection to the browser."));
  });
  console.log(`Compressing ${jobs.length} images...`);
  socket.send(JSON.stringify({
    id: 1,
    method: "Runtime.evaluate",
    params: { expression: `(${work})(${JSON.stringify(jobs)})`, awaitPromise: true },
  }));
  const { error, result } = await reply;
  if (error || result.exceptionDetails) {
    throw new Error(error?.message ?? result.exceptionDetails.exception?.description);
  }
  socket.close();
} finally {
  const closed = new Promise((resolve) => child.once("exit", resolve));
  child.kill();
  await closed;
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }).catch(() => {});
}

for (const dir of ["hd", "mobile"]) {
  const folder = path.join(publicDir, "frames", dir);
  const names = await readdir(folder);
  const sizes = await Promise.all(names.map(async (f) => (await stat(path.join(folder, f))).size));
  console.log(`${dir}: ${names.length} frames, ${(sizes.reduce((a, b) => a + b, 0) / 1024 / 1024).toFixed(1)} MB`);
}
