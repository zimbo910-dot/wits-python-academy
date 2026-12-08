// Talks to the Python worker. Can stop runaway code by restarting the worker.
// Licensed under the Apache License, Version 2.0.

const DEFAULT_TIMEOUT_MS = 10000;

export class PythonRunner {
  constructor({ onStatus = () => {}, onStdout = () => {} } = {}) {
    this.onStatus = onStatus;
    this.onStdout = onStdout;
    this.nextId = 1;
    this.pending = null;
    this.start();
  }

  start() {
    this.ready = false;
    this.onStatus("loading");
    this.worker = new Worker(new URL("./py-worker.js", import.meta.url), { type: "module" });
    this.readyPromise = new Promise((resolve, reject) => {
      this.worker.onmessage = (event) => {
        const msg = event.data;
        if (msg.type === "ready") {
          this.ready = true;
          this.version = msg.version;
          this.onStatus("ready", msg.version);
          resolve();
        } else if (msg.type === "boot-error") {
          this.onStatus("error", msg.message);
          reject(new Error(msg.message));
        } else if (msg.type === "stdout" && this.pending && msg.id === this.pending.id) {
          this.onStdout(msg.text);
        } else if (msg.type === "done" && this.pending && msg.id === this.pending.id) {
          clearTimeout(this.pending.timer);
          const { resolve: done } = this.pending;
          this.pending = null;
          this.onStatus("ready", this.version);
          done(msg);
        }
      };
      this.worker.onerror = (e) => {
        this.onStatus("error", e.message || "Python worker failed to start");
        reject(e);
      };
    });
  }

  /** Stop whatever is running and start a fresh Python. */
  restart(reason = "stopped") {
    this.worker.terminate();
    if (this.pending) {
      clearTimeout(this.pending.timer);
      const { resolve, output } = this.pending;
      this.pending = null;
      resolve({
        type: "done",
        stopped: reason,
        output: output || "",
        run: {
          ok: false,
          errorType: reason === "timeout" ? "Timeout" : "Stopped",
          message:
            reason === "timeout"
              ? "Your program ran for more than 10 seconds, so it was stopped. Is there a loop that never ends?"
              : "You stopped the program.",
        },
        checkResult: null,
      });
    }
    this.start();
  }

  async run(code, { stdin = "", checks = null, files = null, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
    await this.readyPromise;
    if (this.pending) throw new Error("Already running");
    const id = this.nextId++;
    this.onStatus("running");
    return new Promise((resolve) => {
      const timer = setTimeout(() => this.restart("timeout"), timeoutMs);
      this.pending = { id, resolve, timer };
      this.worker.postMessage({ id, code, stdin, checks, files });
    });
  }

  get busy() {
    return !!this.pending;
  }
}
