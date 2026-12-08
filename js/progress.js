// On-device progress store. Nothing leaves the device; there are no accounts.
// Licensed under the Apache License, Version 2.0.
//
// Data shape (schemaVersion 1). Step 2 (adaptive pace) is meant to read this,
// especially `events`, to work out what to show the learner next.
//
// {
//   schemaVersion: 1,
//   learnerId: "local-…",          // random, only identifies this device's record
//   createdAt: ISO string,
//   updatedAt: ISO string,
//   settings: { },                  // reserved for learner preferences (pace etc.)
//   exercises: {
//     [exerciseId]: {
//       status: "not_started" | "in_progress" | "passed",
//       firstOpenedAt, lastActivityAt, passedAt: ISO string | null,
//       runs: number,                 // plain Run presses
//       checks: number,               // Check presses
//       failedChecks: number,         // Check presses that did not pass
//       hintsShown: number,
//       activeMs: number,             // time with the exercise open and the tab visible
//       errorTypes: { [name]: count } // e.g. { SyntaxError: 2, NameError: 1 }
//       lastCode: string,             // so learners can pick up where they left off
//     }
//   },
//   events: [                          // newest last, capped at MAX_EVENTS
//     { t: ISO string, type: "open" | "run" | "check" | "hint" | "reset_code",
//       exerciseId, ok?: boolean, errorType?: string, durationMs?: number,
//       passed?: number, total?: number }
//   ]
// }

const STORAGE_KEY = "wpa.progress.v1";
const MAX_EVENTS = 1000;
export const SCHEMA_VERSION = 1;

function now() {
  return new Date().toISOString();
}

function randomId() {
  if (crypto.randomUUID) return "local-" + crypto.randomUUID();
  return "local-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function emptyProgress() {
  const t = now();
  return {
    schemaVersion: SCHEMA_VERSION,
    learnerId: randomId(),
    createdAt: t,
    updatedAt: t,
    settings: {},
    exercises: {},
    events: [],
  };
}

function emptyExercise() {
  return {
    status: "not_started",
    firstOpenedAt: null,
    lastActivityAt: null,
    passedAt: null,
    runs: 0,
    checks: 0,
    failedChecks: 0,
    hintsShown: 0,
    activeMs: 0,
    errorTypes: {},
    lastCode: null,
  };
}

function migrate(data) {
  // Future schema versions upgrade older records here.
  if (!data || typeof data !== "object" || data.schemaVersion !== SCHEMA_VERSION) {
    return emptyProgress();
  }
  data.exercises ||= {};
  data.events ||= [];
  data.settings ||= {};
  return data;
}

export class ProgressStore {
  constructor(storage = window.localStorage) {
    this.storage = storage;
    this.data = this.load();
    this.listeners = new Set();
  }

  load() {
    try {
      return migrate(JSON.parse(this.storage.getItem(STORAGE_KEY)));
    } catch {
      return emptyProgress();
    }
  }

  save() {
    this.data.updatedAt = now();
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn("Could not save progress", e);
    }
    this.listeners.forEach((fn) => fn(this.data));
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  exercise(id) {
    return (this.data.exercises[id] ||= emptyExercise());
  }

  log(event) {
    this.data.events.push({ t: now(), ...event });
    if (this.data.events.length > MAX_EVENTS) {
      this.data.events.splice(0, this.data.events.length - MAX_EVENTS);
    }
  }

  recordOpen(id) {
    const ex = this.exercise(id);
    const t = now();
    ex.firstOpenedAt ||= t;
    ex.lastActivityAt = t;
    if (ex.status === "not_started") ex.status = "in_progress";
    this.log({ type: "open", exerciseId: id });
    this.save();
  }

  recordRun(id, { ok, errorType, durationMs }) {
    const ex = this.exercise(id);
    ex.runs += 1;
    ex.lastActivityAt = now();
    if (errorType) ex.errorTypes[errorType] = (ex.errorTypes[errorType] || 0) + 1;
    this.log({ type: "run", exerciseId: id, ok, errorType, durationMs });
    this.save();
  }

  recordCheck(id, { ok, errorType, passed, total, durationMs }) {
    const ex = this.exercise(id);
    const t = now();
    ex.checks += 1;
    ex.lastActivityAt = t;
    if (errorType) ex.errorTypes[errorType] = (ex.errorTypes[errorType] || 0) + 1;
    if (ok) {
      if (ex.status !== "passed") ex.passedAt = t;
      ex.status = "passed";
    } else {
      ex.failedChecks += 1;
    }
    this.log({ type: "check", exerciseId: id, ok, errorType, passed, total, durationMs });
    this.save();
  }

  recordHint(id) {
    const ex = this.exercise(id);
    ex.hintsShown += 1;
    ex.lastActivityAt = now();
    this.log({ type: "hint", exerciseId: id });
    this.save();
  }

  recordCodeReset(id) {
    this.log({ type: "reset_code", exerciseId: id });
    this.save();
  }

  saveCode(id, code) {
    this.exercise(id).lastCode = code;
    this.save();
  }

  addActiveTime(id, ms) {
    if (ms <= 0) return;
    this.exercise(id).activeMs += Math.round(ms);
    this.save();
  }

  exportJson() {
    return JSON.stringify(this.data, null, 2);
  }

  importJson(text) {
    const parsed = JSON.parse(text);
    if (!parsed || parsed.schemaVersion !== SCHEMA_VERSION || typeof parsed.exercises !== "object") {
      throw new Error("That file is not a progress backup from this app.");
    }
    this.data = migrate(parsed);
    this.save();
  }

  resetAll() {
    this.data = emptyProgress();
    this.save();
  }
}
