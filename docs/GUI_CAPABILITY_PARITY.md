# End-to-end GUI capability parity

This repository follows the federation rule that human-facing production and
analysis capability is not complete until it is usable through the shipped app
interface.

## Completion boundary

The required chain is:

`backend logic -> API/IPC -> client state -> GUI component -> discoverable workflow`

The GUI must cover configuration, validation, permission handling, loading,
empty, stale, offline, progress, success, failure, and recovery states that
apply to the capability. Analytical outputs must be inspectable through an
appropriate map, table, chart, report, or record view, with provenance,
freshness, and download/export access when the output is an artifact.

The normal user path may not require a terminal command, script, direct API
request, developer tools, or a hidden URL.

## Classifications

| Classification | Required contract |
|---|---|
| `user` | Working backend/analysis binding, discoverable GUI, and E2E GUI test |
| `operator` | Same as `user`, including operational state and safe controls |
| `analysis` | Executable or observable analysis plus rendered results and provenance |
| `client_only` | Discoverable GUI and E2E test; no backend claim |
| `internal` | No GUI required, but a concrete rationale is mandatory |

`active` capabilities satisfy the full contract. `staged` capabilities must be
unreachable behind a feature flag and include a tracking reference and expiry.
`legacy` entries document known one-sided behavior but do not erase its debt.

## Repository files

- `.federation/gui-capabilities.json` — reviewed capability mappings.
- `.federation/gui-parity-baseline.json` — immutable inventory of pre-existing
  candidates used by the no-new-debt ratchet.
- `scripts/check_gui_parity.py` — shared static detector and contract validator.
- `tests/test_gui_parity.py` — regression tests for the detector.
- The frontend `tests/gui-parity.spec.mjs` — manifest-driven browser reachability.
- `.github/workflows/gui-capability-parity.yml` — PR gate and nightly audit.
- `frontend/runtime-receipt.playwright.config.mjs` and
  `frontend/tests/runtime-receipt.spec.mjs` — the runtime receipt run: every active route
  against the backend, seeded from `frontend/tests/fixtures/runtime-receipt`, on
  desktop and mobile web.
- `.federation/runtime-receipt.json` — the committed receipt. The runtime
  dimensions (data, identity, geometry, device) of
  `.federation/gui_backend_contract.json` cite it, and thehub-pr's federation
  auditor clears one only when this receipt shows it passed at a commit it is
  still bound to.
- `scripts/check_runtime_receipt.py` and
  `.github/workflows/gui-runtime-receipt.yml` — rendered from thehub-pr. The job
  re-runs the spec on every change and fails unless the fresh run matches the
  committed receipt check for check.

## Runtime receipt

The receipt is bound to the commit it was generated at. A later change under the
contract's discovery roots or the receipt's `bound_paths` makes it stale, and the
federation audit then reports `RUNTIME_RECEIPT_STALE` until it is regenerated.
To regenerate it, commit the change first, then from `frontend/` on a clean tree
run `npx playwright test -c runtime-receipt.playwright.config.mjs`. The reporter
writes `.federation/runtime-receipt.json` for `HEAD`, and refuses to write one if
the tree differs from `HEAD` in a watched or bound path. `RUNTIME_RECEIPT_OUT`
can name another output file, but only one inside the repository; the reporter
writes nothing elsewhere on disk. Commit the receipt on its own, with the
contract's `source_commit` re-bound to the same commit.

## Signals

The report distinguishes:

- `BACKEND_NOT_GUI_SURFACED`
- `GUI_NOT_BACKEND_WIRED`
- `GUI_WORKFLOW_UNREACHABLE`
- `DEAD_CONTROL`
- `TERMINAL_REQUIRED`
- `ANALYSIS_NOT_GUI_RENDERED`
- `PRODUCTION_PLACEHOLDER_OR_MOCK`
- `GUI_PATH_NOT_E2E_TESTED`
- `EXPIRED_PARITY_EXCEPTION`

The detector inventories HTTP endpoints, production and analysis modules/public
symbols, CLI surfaces, GUI routes/pages/controls, API-client functions,
dead buttons, mock/placeholder markers, and unreachable routes.

## Ratchet and audit behavior

Pull requests run ratchet mode. Current candidates are compared with the
committed baseline and manifest:

- newly unpaired or unclassified candidates fail;
- invalid or expired capability contracts fail;
- existing debt is reported but does not prevent unrelated repairs;
- deleting debt or converting it into a complete mapping is allowed.

The nightly run publishes the complete machine-readable report. A manually
dispatched strict audit fails on all remaining legacy debt.

Do not rewrite the baseline after adding an unpaired feature. Update the
capability manifest and implement the missing side of the chain instead.
