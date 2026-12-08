// End-to-end smoke test. Serve the folder first, e.g.  python -m http.server 8000
// then:  node tests/smoke.mjs http://localhost:8000/
// Needs Playwright (npm i -D playwright && npx playwright install chromium).
// Licensed under the Apache License, Version 2.0.
import { chromium } from "playwright";
import { course } from "../lessons/course.js";

const url = process.argv[2] || "http://localhost:8000/";
const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

let failed = 0;
const ok = (cond, label) => { console.log((cond ? "PASS " : "FAIL ") + label); if (!cond) failed++; };

await page.goto(url);
await page.waitForSelector("#pyStatus.status-ready", { timeout: 60000 });
ok(true, "Python boots");

async function setCode(code) {
  await page.fill("#editor", code);
}
async function check() {
  await page.click("#checkBtn");
  await page.waitForSelector("#pyStatus.status-ready");
  await page.waitForSelector("#feedback:not([hidden])");
  const cls = await page.getAttribute("#feedback", "class");
  return cls + " :: " + (await page.textContent("#feedback")) + " :: " + (await page.textContent("#output"));
}

for (const mod of course.modules) {
  for (const ex of mod.exercises) {
    await page.goto(url + "?exercise=" + ex.id);
    await page.waitForSelector("#pyStatus.status-ready", { timeout: 60000 });
    await setCode(ex.starter);
    let r = await check();
    ok(r.startsWith("feedback fail"), `${ex.id}: starter code does not pass`);
    await setCode(ex.solution);
    r = await check();
    ok(r.startsWith("feedback pass"), `${ex.id}: solution passes` + (r.startsWith("feedback pass") ? "" : "  >> " + r));
  }
}

// Errors are explained
await setCode("print(depth)");
await page.click("#runBtn");
await page.waitForSelector("#pyStatus.status-ready");
const out = await page.textContent("#output");
ok(out.includes("NameError") && out.includes("💡"), "NameError shown with a tip");

// input() reads from the Program input box
await page.evaluate(() => (document.getElementById("stdinBox").open = true));
await page.fill("#stdin", "Chris");
await setCode('name = input("Name? ")\nprint("Hi", name)');
await page.click("#runBtn");
await page.waitForSelector("#pyStatus.status-ready");
ok((await page.textContent("#output")).includes("Hi Chris"), "input() works");

// Stop button rescues an endless loop
await setCode("while True:\n    pass");
await page.click("#runBtn");
await page.waitForSelector("#stopBtn:not([hidden])");
await page.click("#stopBtn");
await page.waitForSelector("#pyStatus.status-ready", { timeout: 60000 });
ok((await page.textContent("#output")).includes("stopped"), "Stop ends an endless loop");

// Progress is saved on the device
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("wpa.progress.v1")));
ok(Object.values(saved.exercises).every((e) => e.status === "passed"), "progress records passes");
ok(saved.events.some((e) => e.type === "check" && e.ok === false), "failed checks are logged");

// Works offline after the first load
await page.waitForFunction(async () => (await caches.keys()).some((k) => k.startsWith("wpa-")) && !!navigator.serviceWorker.controller, null, { timeout: 60000 });
await page.waitForFunction(async () => {
  const c = await caches.open((await caches.keys()).find((k) => k.startsWith("wpa-")));
  return (await c.keys()).length >= 18;
}, null, { timeout: 60000 });
await context.setOffline(true);
await page.reload();
await page.waitForSelector("#pyStatus.status-ready", { timeout: 60000 });
await setCode('print("offline ok")');
await page.click("#runBtn");
await page.waitForSelector("#pyStatus.status-ready");
ok((await page.textContent("#output")).includes("offline ok"), "runs Python with no network");

ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
await browser.close();
process.exit(failed ? 1 : 0);
