# WITS Python Academy

Learn Python step by step, from the very basics up to working with
water-industry **WITS** (Water Industry Telemetry Standard, WITS-DNP3) telemetry
files: point lists, device profiles and event logs from SCADA systems and
outstations such as the Brodersen RTU32M. Later: Modbus/PLC-style work.

All practice data in the course (sites, point lists, profiles, logs) is made up
and simplified. It is not official WITS, utility or vendor material.

- **Works offline.** After the first visit the whole app, including Python
  itself, is saved on your device. It keeps working with no signal.
- **Runs anywhere.** Windows (Edge or Chrome), Android and iPhone. Install it to
  your home screen like an app.
- **Beginner friendly.** Write code, press **Run**, see the output, then press
  **Check** for instant feedback. Hints are there when you get stuck, and
  common errors are explained in plain English.
- **Private.** Your progress is saved only on your device. No account, nothing
  uploaded. You can save a backup file from the menu.

## Try it

Open the GitHub Pages site for this repository (Settings → Pages shows the
address), then install it:

| Device | How to install |
| --- | --- |
| iPhone | Open in **Safari** → Share button → **Add to Home Screen** |
| Android | Open in **Chrome** → ⋮ menu → **Install app** |
| Windows | Open in **Edge** or **Chrome** → install icon in the address bar |

Open it once while you have signal and wait until the menu says
"Ready to use offline". After that it works with no connection.

## Run it on your own PC

You need Python installed. In this folder run:

```
python -m http.server 8000
```

then open <http://localhost:8000/>.

## How it's built

| Path | What it is |
| --- | --- |
| `index.html`, `styles.css` | The page |
| `js/app.js` | Page logic: editor, buttons, feedback, lesson list |
| `js/python-runner.js`, `js/py-worker.js` | Runs Python in the background (so Stop works) |
| `js/progress.js` | On-device progress store; its data shape is documented at the top |
| `lessons/course.js` | The exercises and their checks |
| `sw.js` | Service worker that saves everything for offline use |
| `vendor/pyodide/` | Python for the browser ([Pyodide](https://pyodide.org) 314.0.8) |
| `tests/smoke.mjs` | End-to-end test (Playwright) |

### Adding an exercise

Add an entry to `lessons/course.js`. Each check is a small Python snippet that
can use `output` (everything printed), `lines` and `ns` (the learner's
variables), and uses `assert` with a friendly message:

```python
assert "bit_depth" in ns, "I can't find a variable called bit_depth."
```

After changing any file, bump `VERSION` in `sw.js` so installed copies update.

## License

Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
Pyodide is included under the Mozilla Public License 2.0.
