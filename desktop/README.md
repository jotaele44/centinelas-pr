# Run Centinelas as a desktop app

Double-click the launcher for your system in the repo root:

| System | File |
|---|---|
| macOS | `PRII-CENTINELAS.command` or `PRII-CENTINELAS.app` |
| Windows | `PRII-CENTINELAS.bat` |
| Linux | `PRII-CENTINELAS.sh` |

The **first run** needs an internet connection once: it creates a private
`.venv`, installs the Python dependencies, and builds the frontend (requires
[Python 3.10+](https://www.python.org/downloads/) and
[Node.js](https://nodejs.org) to be installed). Every later run starts
instantly and **works offline** — the app serves the data committed in this
repository from a local server and shows it in a native window.

## The Launch Pad

`desktop/config.py` declares a **Launch Pad**: a screen the shared desktop
runtime shows after setup and before Centinelas starts. On it you choose:

- **Guest or Operator.** Guest is read-only: you can browse signals, matters
  and the pipeline, and the app refuses handoffs, pipeline runs and
  water-disruption actions. Operator allows them from this computer. Operator
  can be protected with a passphrase. Neither mode changes the API's own write
  guard (`server/backend/auth.py`); Guest only adds a refusal in front of it.
- **Open on**: Home, Dashboard, or any page from the navigation.
- **Launch options** (Operator only): the routing confidence threshold, a
  GitHub dispatch token so Handoff can notify the receiving repository, and an
  optional Anthropic API key for language-model classification. The two
  secrets are used for that session and never saved.

It also reports readiness: how many signals are classified, queued, routed and
handed off in the selected data directory. The data directory must be inside
your home folder, this repository, or a folder listed in
`CENTINELAS_DATA_ROOTS`; otherwise readiness shows a single failing **Data
folder** row that says how to allow it. Use the **Launch Pad** button beside
the gear to come back and change the mode or options; the app restarts on the
page.

Guest mode keeps a shared desktop tidy. It does not stop someone who can already
run programs under your account.

`requirements-desktop.txt` pins a `prii-desktop` that includes the Launch Pad
(0.4.0). If you set the app up before that pin moved, run
`python desktop/setup.py --force` once to install the newer runtime.

The Launch Pad is registered as `desktop-launch-pad` in
`.federation/gui-capabilities.json`. Its end-to-end test,
`frontend/tests/desktop-launchpad.spec.mjs`, opens the runtime's real page in a
browser and drives the real bridge and backend through
`frontend/tests/support/launchpad_harness.py`; only the native window is
replaced. It checks the readiness rows, start pages, that Guest is refused a
write and Operator is not, and that an Operator option reaches the backend's
environment. To run it, with the backend, desktop and package requirements
installed (`pip install -e . -r server/backend/requirements.txt -r
requirements-desktop.txt`):

```bash
cd frontend && npm run test:desktop-launchpad
```

Every POST the backend serves changes state, so `LAUNCHPAD["guest_guard"]`
allows a guest none of them. `tests/test_desktop_launchpad.py` pins that: it
counts every non-GET route in `server/backend` and fails until a new one is
classified as a write or as a read-only route a guest may call. It needs the
pinned `prii-desktop`, so it skips in ordinary test runs and runs in
`desktop-build`.

The end-to-end test runs in CI in its own workflow,
`.github/workflows/desktop-launchpad-e2e.yml`. One known runtime defect is
asserted rather than hidden: in Guest, the runtime dims Operator-only options
below the WCAG contrast minimum; the test fails if any other accessibility
violation appears.

## How it works

- `desktop/config.py` — the only per-repo file (title, paths, requirements, and
  the `LAUNCHPAD` declaration).
- `desktop/setup.py` — idempotent one-time setup (`--force` to redo): creates
  the `.venv`, installs the backend + desktop requirements, and builds the
  frontend for same-origin serving.
- `desktop/seed.py` — before the setup-completeness check runs, this replays
  the committed signal ledgers (`data/signals/*.jsonl`) into
  `.centinelas/classified/*.json` so the app opens with real signal data
  instead of an empty pipeline. It only writes when the classified directory
  is empty, so it never overwrites a live `ingest`/`classify`/`dispatch` run —
  this is a deliberate first-run convenience, not a bug.
- `desktop/launch.py` — a thin shim; the actual launcher runtime (uvicorn +
  native window + single-instance lock + `--smoke` CI mode) lives in the
  shared `prii_desktop` package (`thehub-pr/packages/prii_desktop`), pinned to
  an immutable git commit so this repo installs independently. Flags:
  `--no-window`, `--browser`, `--smoke`.

## Command line

```bash
python desktop/setup.py          # one-time setup
.venv/bin/python desktop/launch.py            # native window
.venv/bin/python desktop/launch.py --browser  # browser tab instead
.venv/bin/python desktop/launch.py --no-window  # server only
```

## macOS app icon

`PRII-CENTINELAS.app` is a double-click macOS app (Apple-silicon and Intel).
Double-click it in Finder and the app opens in its own window — no Terminal.
The first launch runs the one-time setup (needs internet once, plus Node.js
for the frontend build); after that it starts straight away and works
offline.

Because the app is a small self-locating wrapper around `desktop/launch.py`,
it must stay at the repo root (it finds the repo from its own location). If
macOS blocks the first open, see **If macOS blocks the first open** below.

## If macOS blocks the first open

The app is safe — it's an open-source launcher script you can read in
`Contents/MacOS/`. macOS blocks it only because it isn't signed with a paid
Apple Developer ID or notarized by Apple, so the first open may show *"cannot
be opened because Apple cannot check it for malicious software"* or an
*"unidentified developer"* notice. That's macOS quarantining files downloaded
from the internet (it happens especially with GitHub's **Download ZIP**). Any
one of the following clears it — you only do this once per download:

- **Easiest — run the helper.** Double-click **`Fix-Gatekeeper.command`** in
  the repo root, then open the app normally. If the helper is itself blocked,
  right-click it → **Open** to run it once.
- **Terminal (always works).** Paste this into Terminal (pasting a command is
  never blocked), then press Return:
  ```bash
  xattr -dr com.apple.quarantine "/path/to/centinelas-pr/PRII-CENTINELAS.app"
  ```
  Tip: type `xattr -dr com.apple.quarantine ` (with a trailing space) and drag
  the app onto the Terminal window to fill in its path.
- **System Settings.** Double-click the app, let macOS block it, then open
  **System Settings → Privacy & Security**, scroll to the message naming the
  app, and click **Open Anyway**. On macOS Sequoia 15 and later this replaces
  the old right-click → **Open** trick.
