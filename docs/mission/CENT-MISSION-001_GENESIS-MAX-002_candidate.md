# CENT-MISSION-001 — Mission expansion reconciliation (candidate)

Status: **PROPOSED, NOT ADOPTED**. Based on main commit `6d112326c4e5307d593e12f572fbec5ff4704487`. Repository: `jotaele44/centinelas-pr`.

## Existing authoritative contracts and preservation

The repository README defines Centinelas as the **pre-officialization public-interest signal producer**. The shared `Matter` lifecycle transitions to MoneySweep for officialized records. The README and `frontend/README.md` designate the producer frontend **diagnostic-only**, with the federation's supported product UI in TheHub (ADR 0001). `.federation/admin-boundary.json` restricts Centinelas to `BOUNDED_OPERATIONAL`, forbids global federation administration and makes global mutations fail closed during Hub outages. `AGENTS.md` is generated from TheHub templates and must not be hand-edited. Existing GUI parity rules require a complete backend-to-GUI path and real E2E tests for user capabilities.

The FOIA disposition contract (`docs/FOIA_DISPOSITION_ENGINE_v0_1.md`) already establishes release monitoring, finding-level routing, TheHub Evidence as canonical source archive, append-only outbox, idempotent acknowledgments and human adjudication. Reuse these contracts; do not invent a competing evidence store or routing mechanism. Secondary-source monitoring doctrine prohibits turning a search result, page edit or article into a verified fact without independent qualification.

## Mission addition — bounded, additive

Discover and monitor legislative and institutional opportunities, legal obligations, government accountability signals, and environmentally sustainable public-interest mechanisms within existing US–PR political status. **Do not convert legal-policy desirability into enforcement authority.** No partisan advocacy, automatic legal filing, public accusation, unauthorized surveillance or privileged government action.

This is an **additional intelligence topic and producer workflow**, not a replacement of the signal lifecycle, not an independent citizen action platform, and not a unilateral change to federation product authority.

## Functional responsibilities

| Function | Existing or proposed owner |
|---|---|
| Discovery, sourcing, signal classification, change detection, public-matter linkage | Centinelas |
| Original canonical evidence package | TheHub Evidence (existing FOIA contract) |
| Cross-repository federation governance and product surface | TheHub |
| Officialized financial/contracts/payments/legislation matching | MoneySweep as existing official-record handoff |
| Public-facing AI assistance | Mucaro, subject to federation permissions |
| Utility/environment analysis | AguaYLuz |
| Financial impact | MoneySweep |
| Spatial implications | Spiderweb |
| Aviation/logistics | Skywatcher |
| Specialized anomalous phenomena investigations | OVNIS |
| PR-LORA legal-opportunity research program | Independent program; Centinelas proposed discovery steward only |

## Candidate linked records — extensions, not duplicate registries

Prefer `Signal`, `Matter`, `Evidence`, `Source`, `CoverageGap`, `Watchlist`, `HandoffCandidate` and the existing FOIA finding and routing contracts.

Proposed reference-backed projections, **not yet software schemas**:

- **Legal authority candidate:** statute/section, jurisdiction, effective date, amendment or repeal, provenance, controlling interpretation, qualification state.
- **Institutional authority candidate:** actor, action, delegation, bounds, source and uncertainty.
- **Duty candidate:** duty bearer, operative obligation, preconditions, deadline, exception, possible review or remedy.
- **Opportunity candidate:** objective, public beneficiaries, lawful mechanism, prerequisites, alternatives, financial and environmental uncertainty.
- **Pathway candidate:** civilian/private/municipal/regulatory/legislative/executive/federal initiation; approving actor, executor, forum, standing/exhaustion conditions; mandatory duty versus discretionary request.
- **Compliance signal:** observed performance, obligation reference, reported deficiency, source; absence of a record must not be treated as proven noncompliance.

Only promote a finding to legally qualified after current authoritative text, amendments, jurisdiction, effective-date and material case-law checks. Require independent legal review before labeling a procedural remedy enforceable.

## Scope and UI

Existing producer diagnostic UI remains diagnostic. Candidate future diagnostic views: source-linked Opportunity Queue, Authority/Pathway Inspector, Duty/Compliance Signal Review and Material Change Alerts. TheHub and Mucaro are the federation's proposed user-facing paths, **subject to the existing ADR and governance**. Do not add GUI routes, buttons or placeholders until backend contracts, `.federation/gui-capabilities.json`, E2E test and genuine before/after screenshot gates are in scope.

## Non-goals / immutable controls

No political-status reform, partisan direction, governmental impersonation, legal proceedings, automated policy execution, confidential personal-data harvesting, direct changes to `main`, auto-merge, deployment or asserted legal certification.

## Qualification ledger

| Gate | State | Evidence or blocker |
|---|---|---|
| Exact main identity | PASS | `6d112326c4e5307d593e12f572fbec5ff4704487` from GitHub branch |
| README lifecycle and UI authority | PASS | `README.md`, `frontend/README.md` |
| Bounded admin boundary | PASS | `.federation/admin-boundary.json` |
| Existing FOIA routing ownership | PASS | `docs/FOIA_DISPOSITION_ENGINE_v0_1.md` |
| Secondary-source doctrine | PASS | `docs/source-monitoring/secondary_source_monitoring_doctrine_v0_1.md` |
| Complete registry and implementation inventory | PARTIAL | Broader code-level and cross-repository audit pending |
| PR-LORA CP01 integrity | PASS in conversation workspace | SHA-256 `ee6df800c87a7197ec80e2d3aa99dc117535dbf52f497ff4b8181e2e84ec860a`; no original bytes committed to repository |
| Current live GUI screenshot baseline | UNVERIFIED | No authenticated live Centinelas runtime |
| Runtime and regression tests | UNVERIFIED | Documentation-only GitHub commit; no local runner invoked |
| Independent review and adoption | OPEN | No approval or merge |

Draft content is not itself a code or legal certification. Preserve future changes on an isolated branch; reconcile federation contracts before implementation.
