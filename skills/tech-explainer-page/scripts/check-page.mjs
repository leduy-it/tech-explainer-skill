#!/usr/bin/env node
// Headless check of a tech explainer page, for agents and CI. No npm dependencies: it starts the Chrome or Chromium
// already on the machine (or CHROME_PATH) over the DevTools protocol, opens the page at 390px and 1280px, runs
// check-layout.js at each width, saves a full-page screenshot of each, and exits 1 when any issue is found.
//
//   node scripts/check-page.mjs page.html [--out dir] [--dark]      (Node 22+; light theme unless --dark)
// In a Linux container Chrome usually needs CHROME_FLAGS="--no-sandbox"; extra flags come from that variable.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const page = args.find((a) => !a.startsWith("--"));
const outIndex = args.indexOf("--out");
if (!page || !existsSync(page)) {
  console.error("usage: node check-page.mjs page.html [--out dir] [--dark]");
  process.exit(2);
}
const out = resolve(outIndex >= 0 ? args[outIndex + 1] : dirname(page));
const here = dirname(fileURLToPath(import.meta.url));
const check = readFileSync(join(here, "check-layout.js"), "utf8");
const WIDTHS = [390, 1280];
const scheme = args.includes("--dark") ? "dark" : "light";

const candidates = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
].filter(Boolean);
const chrome = candidates.find((p) => existsSync(p));
if (!chrome) {
  console.error("No Chrome or Chromium found; set CHROME_PATH, or run check-layout.js in a browser at 390px and 1280px instead.");
  process.exit(2);
}

const profile = mkdtempSync(join(tmpdir(), "explainer-check-"));
let proc;
async function cleanup() {
  if (proc && proc.exitCode === null) {
    const gone = new Promise((ok) => proc.once("exit", ok));
    proc.kill();
    await Promise.race([gone, new Promise((ok) => setTimeout(ok, 3000))]);
    if (proc.exitCode === null) proc.kill("SIGKILL");
  }
  rmSync(profile, { recursive: true, force: true });
}
for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, async () => { await cleanup(); process.exit(130); });
// A cold Chrome can take a while to print its DevTools address; wait up to 60 s, and try once more before giving up.
async function launch() {
  proc = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run",
    "--no-default-browser-check", "--hide-scrollbars", "--force-color-profile=srgb",
    ...(process.env.CHROME_FLAGS || "").split(/\s+/).filter(Boolean), "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  return new Promise((ok, fail) => {
    let log = "";
    const timer = setTimeout(() => fail(new Error("Chrome did not start within 60 s: " + log.slice(-400))), 60000);
    proc.once("exit", (code) => { clearTimeout(timer); fail(new Error(`Chrome exited (${code}): ` + log.slice(-400))); });
    proc.stderr.on("data", (d) => {
      log += d;
      const m = log.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) { clearTimeout(timer); ok(m[1]); }
    });
  });
}
let wsUrl;
for (let attempt = 1; !wsUrl; attempt++) {
  try {
    wsUrl = await launch();
  } catch (error) {
    if (proc.exitCode === null) { proc.kill("SIGKILL"); await new Promise((ok) => proc.once("exit", ok)); }
    if (attempt === 2) {
      console.error(error.message);
      await cleanup();
      process.exit(2);
    }
  }
}

let socket, nextId = 0;
const pending = new Map(), waiters = [];
async function connect(url) {
  socket = new WebSocket(url);
  await new Promise((ok, fail) => { socket.onopen = ok; socket.onerror = fail; });
  socket.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const { ok, fail } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? fail(new Error(msg.error.message)) : ok(msg.result);
    } else if (msg.method) {
      for (const w of [...waiters]) if (w.method === msg.method) { waiters.splice(waiters.indexOf(w), 1); w.ok(msg.params); }
    }
  };
}
const send = (method, params = {}, sessionId) => new Promise((ok, fail) => {
  const id = ++nextId;
  pending.set(id, { ok, fail });
  socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
});
const once = (method) => new Promise((ok) => waiters.push({ method, ok }));

let failed = false;
try {
  await connect(wsUrl);
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  await s("Page.enable");
  await s("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] });
  mkdirSync(out, { recursive: true });
  const stem = basename(page).replace(/\.html?$/, "");
  for (const width of WIDTHS) {
    await s("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 });
    const loaded = once("Page.loadEventFired");
    await s("Page.navigate", { url: pathToFileURL(resolve(page)).href });
    await loaded;
    await s("Runtime.evaluate", { expression: "document.fonts.ready.then(() => true)", awaitPromise: true });
    const { result } = await s("Runtime.evaluate", { expression: check, returnByValue: true });
    const report = result.value;
    const { cssContentSize } = await s("Page.getLayoutMetrics");
    const shot = await s("Page.captureScreenshot", { format: "png", captureBeyondViewport: true,
      clip: { x: 0, y: 0, width, height: Math.ceil(cssContentSize.height), scale: 1 } });
    const file = join(out, `${stem}-${width}${scheme === "dark" ? "-dark" : ""}.png`);
    writeFileSync(file, Buffer.from(shot.data, "base64"));
    console.log(`${width}px: ${report.ok ? "ok" : report.issues.length + " issue(s)"} · screenshot ${file}`);
    for (const f of report.figures) console.log(`  ${f.figure}: ${f.nodes} boxes, ${f.arrows} arrows`);
    for (const issue of report.issues) console.log("  - " + issue);
    failed ||= !report.ok;
  }
} catch (error) {
  console.error(error.message);
  failed = true;
} finally {
  try { socket?.close(); } catch {}
  await cleanup();
}
process.exit(failed ? 1 : 0);
