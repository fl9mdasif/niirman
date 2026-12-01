import { spawn } from "node:child_process";
import { mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";

const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const profile = resolve("artifacts/chrome-check");
const port = 9229;
await mkdir(profile, { recursive: true });
const child = spawn(chrome, ["--headless=new", "--no-sandbox", "--disable-gpu", `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`, "about:blank"], { stdio: "ignore" });

async function tabUrl() {
  for (let i = 0; i < 50; i++) {
    try {
      const tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = tabs.find((tab) => tab.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* Chrome is starting. */ }
    await new Promise((done) => setTimeout(done, 200));
  }
  throw new Error("Chrome debugging port did not open");
}

try {
  const ws = new WebSocket(await tabUrl());
  await new Promise((done, fail) => { ws.addEventListener("open", done, { once: true }); ws.addEventListener("error", fail, { once: true }); });
  let id = 0;
  const pending = new Map();
  let errors = [];
  let failed = [];
  ws.addEventListener("message", ({ data }) => {
    const event = JSON.parse(data);
    if (event.id && pending.has(event.id)) {
      const { done, fail } = pending.get(event.id);
      pending.delete(event.id);
      if (event.error) fail(new Error(event.error.message));
      else done(event.result);
    }
    if (event.method === "Runtime.consoleAPICalled" && event.params.type === "error") errors.push(event.params.args.map((arg) => arg.value ?? arg.description).join(" "));
    if (event.method === "Log.entryAdded" && event.params.entry.level === "error") errors.push(event.params.entry.text);
    if (event.method === "Network.responseReceived" && event.params.response.status >= 400) failed.push(`${event.params.response.status} ${event.params.response.url}`);
  });
  const send = (method, params = {}) => new Promise((done, fail) => {
    const next = ++id;
    pending.set(next, { done, fail });
    ws.send(JSON.stringify({ id: next, method, params }));
  });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Log.enable");
  await send("Network.enable");
  for (const width of [360, 390, 768, 1024, 1280, 1440]) {
    for (const locale of ["en", "bn"]) {
      errors = [];
      failed = [];
      await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
      await send("Page.navigate", { url: `http://localhost:3001/${locale}` });
      await new Promise((done) => setTimeout(done, 2500));
      const result = await send("Runtime.evaluate", { expression: `JSON.stringify({viewport:innerWidth,document:document.documentElement.scrollWidth,sections:[...document.querySelectorAll('main section')].filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.id)})`, returnByValue: true });
      console.log(JSON.stringify({ locale, width, ...JSON.parse(result.result.value), errors, failed }));
    }
  }
  ws.close();
} finally {
  child.kill();
  await new Promise((done) => setTimeout(done, 500));
  await rm(profile, { recursive: true, force: true });
}
