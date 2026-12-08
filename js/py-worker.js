// Runs Python (Pyodide) in a background worker so the page never freezes,
// and so a runaway loop can be stopped by restarting the worker.
// Licensed under the Apache License, Version 2.0.

import { loadPyodide } from "../vendor/pyodide/pyodide.mjs";

let pyodide = null;

async function boot() {
  pyodide = await loadPyodide({
    indexURL: new URL("../vendor/pyodide/", import.meta.url).href,
  });
  // Helper used to run learner code in a fresh namespace and describe errors simply.
  pyodide.runPython(`
import sys, traceback

def _wpa_run(code, ns):
    try:
        compiled = compile(code, "<your code>", "exec")
    except SyntaxError as e:
        return {"ok": False, "errorType": type(e).__name__,
                "line": e.lineno, "message": f"{type(e).__name__}: {e.msg} (line {e.lineno})"}
    try:
        exec(compiled, ns)
    except BaseException as e:
        tb = traceback.extract_tb(e.__traceback__)
        line = None
        for frame in tb:
            if frame.filename == "<your code>":
                line = frame.lineno
        msg = f"{type(e).__name__}: {e}"
        if line:
            msg += f" (line {line})"
        return {"ok": False, "errorType": type(e).__name__, "line": line, "message": msg}
    return {"ok": True}

def _wpa_rerun(src, files=None):
    """Run the learner's code again (e.g. with other numbers or another data file)
    and return everything it printed, plus any error message."""
    import io, contextlib
    if files:
        for name, content in files.items():
            with open(name, "w") as fh:
                fh.write(content)
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        try:
            exec(compile(src, "<your code>", "exec"), {})
        except BaseException as e:
            print(f"{type(e).__name__}: {e}")
    return buf.getvalue()

def _wpa_check(check_code, output, ns, code):
    import re
    failures = []
    passed = 0
    for block in check_code:
        env = {"output": output, "ns": ns, "lines": output.splitlines(),
               "code": code, "rerun": _wpa_rerun, "re": re}
        try:
            exec(block, env)
            passed += 1
        except AssertionError as e:
            failures.append(str(e) or "Not quite yet.")
        except Exception as e:
            failures.append(f"Checker problem: {type(e).__name__}: {e}")
    return {"passed": passed, "total": len(check_code), "failures": failures}
`);
}

const ready = boot()
  .then(() => postMessage({ type: "ready", version: pyodide.version }))
  .catch((err) => postMessage({ type: "boot-error", message: String(err) }));

function toJs(proxy) {
  const out = proxy.toJs({ dict_converter: Object.fromEntries });
  proxy.destroy();
  return out;
}

self.onmessage = async (event) => {
  const { id, code, stdin = "", checks = null, files = null } = event.data;
  await ready;
  if (!pyodide) return;

  let output = "";
  const write = (text) => {
    output += text;
    postMessage({ type: "stdout", id, text });
  };
  pyodide.setStdout({ batched: (s) => write(s + "\n") });
  pyodide.setStderr({ batched: (s) => write(s + "\n") });

  // input() reads from the "Program input" box, one line at a time.
  const inputLines = stdin.split(/\r?\n/);
  let inputIndex = 0;
  pyodide.setStdin({
    stdin: () => (inputIndex < inputLines.length ? inputLines[inputIndex++] : undefined),
    autoEOF: true,
  });

  // Sample data files the exercise provides (e.g. a WITS record) go in the working folder.
  if (files) {
    for (const [name, content] of Object.entries(files)) pyodide.FS.writeFile(name, content);
  }

  const ns = pyodide.globals.get("dict")();
  const started = performance.now();
  const run = toJs(pyodide.globals.get("_wpa_run")(code, ns));

  let checkResult = null;
  if (run.ok && checks && checks.length) {
    const pyChecks = pyodide.toPy(checks);
    checkResult = toJs(pyodide.globals.get("_wpa_check")(pyChecks, output, ns, code));
    pyChecks.destroy();
  }
  ns.destroy();

  postMessage({
    type: "done",
    id,
    run,
    output,
    checkResult,
    durationMs: Math.round(performance.now() - started),
  });
};
