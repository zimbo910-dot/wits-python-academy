// WITS Python Academy: page logic.
// Licensed under the Apache License, Version 2.0.

import { PythonRunner } from "./python-runner.js";
import { ProgressStore } from "./progress.js";
import { course, allExercises } from "../lessons/course.js";

const $ = (id) => document.getElementById(id);
const els = {
  menuBtn: $("menuBtn"), sidebar: $("sidebar"), pyStatus: $("pyStatus"),
  lessonList: $("lessonList"), progressFill: $("progressFill"), progressText: $("progressText"),
  lessonModule: $("lessonModule"), lessonTitle: $("lessonTitle"), lessonIntro: $("lessonIntro"),
  editor: $("editor"), gutter: $("gutter"), stdin: $("stdin"), stdinBox: $("stdinBox"),
  runBtn: $("runBtn"), checkBtn: $("checkBtn"), hintBtn: $("hintBtn"), stopBtn: $("stopBtn"),
  resetCodeBtn: $("resetCodeBtn"), clearBtn: $("clearBtn"), output: $("output"),
  feedback: $("feedback"), hints: $("hints"), prevBtn: $("prevBtn"), nextBtn: $("nextBtn"),
  installBtn: $("installBtn"), offlineState: $("offlineState"),
  exportBtn: $("exportBtn"), importInput: $("importInput"), resetBtn: $("resetBtn"),
};

// Plain-English help for the errors beginners meet most.
const ERROR_TIPS = {
  SyntaxError: "Python couldn't read a line. Look for a missing quote, bracket or colon on that line.",
  IndentationError: "The spaces at the start of a line don't line up. Lines in the same block need the same indent.",
  NameError: "Python doesn't know that name. Check the spelling, and that you created the variable before using it.",
  TypeError: "Two kinds of value were mixed that don't go together, like adding text to a number.",
  ValueError: "The value has the right type but isn't usable, like turning \"abc\" into a number.",
  ZeroDivisionError: "Something was divided by zero.",
  IndexError: "You asked for a position in a list that doesn't exist. Positions start at 0.",
  KeyError: "That key isn't in the dictionary. Check its spelling.",
  EOFError: "input() ran out of answers. Add more lines to the Program input box.",
  Timeout: "Tip: a while loop needs something inside it that eventually makes its condition false.",
};

const exercises = allExercises();
const progress = new ProgressStore();
let current = null;
let hintsShown = 0;
let activeSince = null;

// ---------- Python ----------
const runner = new PythonRunner({
  onStatus(state, detail) {
    const s = els.pyStatus;
    s.className = "status status-" + state;
    s.textContent = {
      loading: "Starting Python…",
      ready: "Python ready",
      running: "Running…",
      error: "Python failed to load",
    }[state];
    if (state === "error") s.title = detail || "";
    const busy = state === "running";
    els.runBtn.disabled = state !== "ready";
    els.checkBtn.disabled = state !== "ready" || !current?.checks?.length;
    els.stopBtn.hidden = !busy;
  },
  onStdout(text) {
    appendOutput(text);
  },
});

function appendOutput(text, cls) {
  const span = document.createElement("span");
  if (cls) span.className = cls;
  span.textContent = text;
  els.output.appendChild(span);
  els.output.scrollTop = els.output.scrollHeight;
}

function showError(run) {
  appendOutput((els.output.textContent && !els.output.textContent.endsWith("\n") ? "\n" : "") + run.message + "\n", "err");
  const tip = ERROR_TIPS[run.errorType];
  if (tip) appendOutput("💡 " + tip + "\n", "sys");
}

async function execute(withChecks) {
  if (!current || runner.busy) return;
  const code = els.editor.value;
  progress.saveCode(current.id, code);
  els.output.textContent = "";
  els.feedback.hidden = true;
  const result = await runner.run(code, {
    stdin: els.stdin.value,
    checks: withChecks ? current.checks : null,
    files: current.files || null,
  });
  const { run, checkResult } = result;
  if (!run.ok) showError(run);
  else if (!result.output) appendOutput("(Your program ran but printed nothing.)\n", "sys");

  if (!withChecks) {
    progress.recordRun(current.id, { ok: run.ok, errorType: run.errorType, durationMs: result.durationMs });
    return;
  }
  const ok = run.ok && checkResult && checkResult.failures.length === 0;
  progress.recordCheck(current.id, {
    ok, errorType: run.errorType,
    passed: checkResult?.passed ?? 0, total: current.checks.length,
    durationMs: result.durationMs,
  });
  showFeedback(ok, run, checkResult);
  renderList();
}

function showFeedback(ok, run, checkResult) {
  const fb = els.feedback;
  fb.hidden = false;
  fb.className = "feedback " + (ok ? "pass" : "fail");
  fb.innerHTML = "";
  const h = document.createElement("h3");
  if (ok) {
    h.textContent = "✅ Well done! That's correct.";
    fb.appendChild(h);
    const p = document.createElement("p");
    const next = exercises[exercises.indexOf(current) + 1];
    p.textContent = next ? `Ready for the next one: "${next.title}".` : "You've finished every exercise available so far.";
    fb.appendChild(p);
    return;
  }
  if (!run.ok) {
    h.textContent = "Your code hit an error before it could be checked.";
    fb.appendChild(h);
    const p = document.createElement("p");
    p.textContent = "Read the red message in the Output box, fix that line, and try again.";
    fb.appendChild(p);
    return;
  }
  h.textContent = `Not quite yet (${checkResult.passed} of ${checkResult.total} checks passed)`;
  fb.appendChild(h);
  const ul = document.createElement("ul");
  // Show only the first problem, so beginners fix one thing at a time.
  const li = document.createElement("li");
  li.textContent = checkResult.failures[0];
  ul.appendChild(li);
  fb.appendChild(ul);
}

// ---------- Lessons ----------
function renderList() {
  els.lessonList.innerHTML = "";
  for (const mod of course.modules) {
    const title = document.createElement("li");
    title.className = "module-title";
    title.textContent = mod.title;
    els.lessonList.appendChild(title);
    for (const ex of mod.exercises) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      const status = progress.data.exercises[ex.id]?.status ?? "not_started";
      const mark = document.createElement("span");
      mark.className = "mark";
      mark.textContent = status === "passed" ? "✅" : status === "in_progress" ? "✏️" : "○";
      btn.append(mark, document.createTextNode(ex.title));
      if (current && current.id === ex.id) btn.classList.add("active");
      btn.addEventListener("click", () => { openExercise(ex.id); closeMenu(); });
      li.appendChild(btn);
      els.lessonList.appendChild(li);
    }
  }
  const done = exercises.filter((e) => progress.data.exercises[e.id]?.status === "passed").length;
  els.progressFill.style.width = (exercises.length ? (100 * done) / exercises.length : 0) + "%";
  els.progressText.textContent = `${done} of ${exercises.length} done`;
}

function flushActiveTime() {
  if (current && activeSince) {
    progress.addActiveTime(current.id, Date.now() - activeSince);
    activeSince = document.visibilityState === "visible" ? Date.now() : null;
  }
}

function openExercise(id) {
  flushActiveTime();
  const ex = exercises.find((e) => e.id === id) || exercises[0];
  current = ex;
  hintsShown = 0;
  progress.data.settings.lastExerciseId = ex.id;
  progress.recordOpen(ex.id);
  activeSince = Date.now();

  els.lessonModule.textContent = ex.moduleTitle;
  els.lessonTitle.textContent = ex.title;
  els.lessonIntro.innerHTML = ex.intro; // trusted, ships with the app
  els.editor.value = progress.exercise(ex.id).lastCode ?? ex.starter;
  els.stdin.value = ex.stdin ?? "";
  els.stdinBox.open = !!ex.stdin;
  els.output.textContent = "";
  els.feedback.hidden = true;
  els.hints.hidden = true;
  els.hints.innerHTML = "";
  els.hintBtn.disabled = !ex.hints?.length;
  els.checkBtn.disabled = !runner.ready || !ex.checks?.length;
  const i = exercises.indexOf(ex);
  els.prevBtn.disabled = i <= 0;
  els.nextBtn.disabled = i >= exercises.length - 1;
  updateGutter();
  renderList();
}

function showHint() {
  if (!current?.hints?.length) return;
  if (hintsShown >= current.hints.length) return;
  hintsShown += 1;
  progress.recordHint(current.id);
  els.hints.hidden = false;
  const ol = document.createElement("ol");
  current.hints.slice(0, hintsShown).forEach((h) => {
    const li = document.createElement("li");
    li.textContent = h;
    ol.appendChild(li);
  });
  els.hints.innerHTML = "<strong>Hints</strong>";
  els.hints.appendChild(ol);
  if (hintsShown >= current.hints.length) els.hintBtn.disabled = true;
}

// ---------- Editor helpers ----------
function updateGutter() {
  const n = els.editor.value.split("\n").length;
  els.gutter.textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n");
  els.gutter.scrollTop = els.editor.scrollTop;
}

let saveTimer = null;
els.editor.addEventListener("input", () => {
  updateGutter();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => current && progress.saveCode(current.id, els.editor.value), 800);
});
els.editor.addEventListener("scroll", () => { els.gutter.scrollTop = els.editor.scrollTop; });
els.editor.addEventListener("keydown", (e) => {
  const ta = els.editor;
  if (e.key === "Tab" && !e.shiftKey) {
    e.preventDefault();
    document.execCommand("insertText", false, "    ") ||
      ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end");
  } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    execute(false);
  } else if (e.key === "Enter") {
    // Keep the current indent, and indent one more level after a colon.
    const before = ta.value.slice(0, ta.selectionStart);
    const line = before.slice(before.lastIndexOf("\n") + 1);
    let indent = line.match(/^\s*/)[0];
    if (/:\s*$/.test(line)) indent += "    ";
    if (indent) {
      e.preventDefault();
      document.execCommand("insertText", false, "\n" + indent) ||
        ta.setRangeText("\n" + indent, ta.selectionStart, ta.selectionEnd, "end");
      updateGutter();
    }
  }
});

// ---------- Buttons ----------
els.runBtn.addEventListener("click", () => execute(false));
els.checkBtn.addEventListener("click", () => execute(true));
els.stopBtn.addEventListener("click", () => runner.restart("stopped"));
els.hintBtn.addEventListener("click", showHint);
els.clearBtn.addEventListener("click", () => { els.output.textContent = ""; });
els.resetCodeBtn.addEventListener("click", () => {
  if (!current) return;
  if (!confirm("Put the starting code back? Your changes to this exercise will be lost.")) return;
  els.editor.value = current.starter;
  progress.saveCode(current.id, current.starter);
  progress.recordCodeReset(current.id);
  updateGutter();
});
els.prevBtn.addEventListener("click", () => {
  const i = exercises.indexOf(current);
  if (i > 0) openExercise(exercises[i - 1].id);
});
els.nextBtn.addEventListener("click", () => {
  const i = exercises.indexOf(current);
  if (i < exercises.length - 1) openExercise(exercises[i + 1].id);
});

function closeMenu() {
  els.sidebar.classList.remove("open");
  els.menuBtn.setAttribute("aria-expanded", "false");
}
els.menuBtn.addEventListener("click", () => {
  const open = els.sidebar.classList.toggle("open");
  els.menuBtn.setAttribute("aria-expanded", String(open));
});

// Progress backup / restore / reset
els.exportBtn.addEventListener("click", () => {
  const blob = new Blob([progress.exportJson()], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `wits-python-progress-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
els.importInput.addEventListener("change", async () => {
  const file = els.importInput.files[0];
  if (!file) return;
  try {
    progress.importJson(await file.text());
    openExercise(progress.data.settings.lastExerciseId);
    alert("Progress restored.");
  } catch (e) {
    alert(e.message);
  }
  els.importInput.value = "";
});
els.resetBtn.addEventListener("click", () => {
  if (!confirm("Delete all progress on this device and start over?")) return;
  progress.resetAll();
  openExercise(exercises[0].id);
});

// Track time spent only while the app is visible.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    flushActiveTime();
    activeSince = null;
  } else if (current) {
    activeSince = Date.now();
  }
});

// ---------- Install + offline ----------
let deferredPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  els.installBtn.hidden = false;
});
els.installBtn.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  els.installBtn.hidden = true;
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", (e) => {
    if (e.data?.type === "cached") els.offlineState.textContent = "✅ Ready to use offline.";
  });
  navigator.serviceWorker
    .register("sw.js")
    .then(async (reg) => {
      await navigator.serviceWorker.ready;
      if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
      const cached = await caches.keys().then((keys) => keys.some((k) => k.startsWith("wpa-")));
      els.offlineState.textContent = cached ? "✅ Ready to use offline." : "Saving files for offline use…";
      reg.active?.postMessage({ type: "status" });
    })
    .catch(() => { els.offlineState.textContent = "Offline mode isn't available in this browser."; });
} else {
  els.offlineState.textContent = "Offline mode isn't available in this browser.";
}

// ---------- Start ----------
const startId = new URLSearchParams(location.search).get("exercise") || progress.data.settings.lastExerciseId;
openExercise(startId);
