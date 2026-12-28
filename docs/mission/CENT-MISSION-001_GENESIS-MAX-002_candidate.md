# CENT-MISSION-001 — Mission expansion reconciliation (candidate)

Status: **PROPOSED, NOT ADOPTED**. Based on main commit `6d112326c4e5307d593e12f572fbec5ff4704487`. Repository: `jotaele44/centinelas-pr`.

## Existing authoritative contracts and preservation

The repository README defines Centinelas as the **pre-officialization public-interest signal producer**. The shared `Matter` lifecycle transitions to MoneySweep for officialized records. The README and `frontend/README.md` retain **diagnostic-only** descriptions from ADR 0001; these are stale relative to accepted TheHub ADR 0014 (2026-11-15), which supersedes the diagnostic-only demotion. Centinelas owns a complete supported **domain GUI**, while TheHub exclusively owns **cross-producer views**. Per TheHub [TheHub Federation GUI Standard](https://github.com/jotaele44/thehub-pr/blob/main/docs/FEDERATION_GUI_STANDARD.md), producer adoption of the shared shell is phased, and Centinelas-specific adoption is not presumed complete. `.federation/admin-boundary.json` restricts Centinelas to `BOUNDED_OPERATIONAL`, forbids global federation administration and makes global mutations fail closed during Hub outages. `AGENTS.md` is generated from TheHub templates and must not be hand-edited. Existing GUI parity rules require a complete backend-to-GUI path and real E2E tests for user capabilities.

The FOIA disposition contract (`docs/FOIA_DISPOSITION_ENGINE_v0_1.md`) already establishes release monitoring, finding-level routing, TheHub Evidence as canonical source archive, append-only outbox, idempotent acknowledgments and human adjudication. Reuse these contracts; do not invent a competing evidence store or routing mechanism. Secondary-source monitoring doctrine prohibits turning a search result, page edit or article into a verified fact without independent qualification.

## Mission addition — bounded, additive

Discover and monitor legislative and institutional opportunities, legal obligations, government accountability signals, and environmentally sustainable public-interest mechanisms within existing US–PR political status. **Do not convert legal-policy desirability into enforcement authority.** No partisan advocacy, automatic legal filing, public accusation, unauthorized surveillance or privileged government action.

This is an **additional intelligence topic and producer workflow**, not a replacement of the signal lifecycle, not an independent citizen action platform, and not a unilateral change to federation product authority.

## Functional responsibilities

| Function | Existing or proposed owner |
|---|---|
| Discovery, sourcing, signal classification, change detection, public-matter linkage | Centinelas |
| Original canonical evidence package | TheHub Evidence (existing FOIA contract) |
| Cross-repository federation governance and cross-producer UI | TheHub |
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

Centinelas's producer GUI is a **supported domain application under TheHub ADR 0014**, despite stale README banners. Candidate **domain** views: source-linked Opportunity Queue, Authority/Pathway Inspector, Duty/Compliance Signal Review and Material Change Alerts. TheHub retains exclusive ownership of **cross-producer** views, and Mucaro remains the proposed public-facing agent, subject to federation permissions. Domain GUI adoption must respect [TheHub Federation GUI Standard](https://github.com/jotaele44/thehub-pr/blob/main/docs/FEDERATION_GUI_STANDARD.md) in TheHub, including adoption-specific template status and complete backend-to-GUI parity. Do not add GUI routes, buttons or placeholders until backend contracts, `.federation/gui-capabilities.json` or applicable extension manifest, E2E test and genuine before/after screenshot gates are in scope.

## Non-goals / immutable controls

No political-status reform, partisan direction, governmental impersonation, legal proceedings, automated policy execution, confidential personal-data harvesting, direct changes to `main`, auto-merge, deployment or asserted legal certification.

## Qualification ledger

| Gate | State | Evidence or blocker |
|---|---|---|
| Exact main identity | PASS | `6d112326c4e5307d593e12f572fbec5ff4704487` from GitHub branch |
| README lifecycle and UI authority | PARTIAL | Lifecycle confirmed; README diagnostic-only UI claim superseded by TheHub ADR 0014 |
| Bounded admin boundary | PASS | `.federation/admin-boundary.json` |
| Existing FOIA routing ownership | PASS | `docs/FOIA_DISPOSITION_ENGINE_v0_1.md` |
| Secondary-source doctrine | PASS | `docs/source-monitoring/secondary_source_monitoring_doctrine_v0_1.md` |
| Complete registry and implementation inventory | PARTIAL | Broader code-level and cross-repository audit pending |
| PR-LORA CP01 integrity | PASS in conversation workspace | SHA-256 `ee6df800c87a7197ec80e2d3aa99dc117535dbf52f497ff4b8181e2e84ec860a`; no original bytes committed to repository |
| Current live GUI screenshot baseline | UNVERIFIED | Historical `docs/a11y-evidence/screenshot-manifest.json` and PNGs present, but no exact-current-head live capture |
| Runtime and regression tests | UNVERIFIED | Documentation-only GitHub commit; no local runner invoked |
| Independent review and adoption | OPEN | No approval or merge |

Draft content is not itself a code or legal certification. Preserve future changes on an isolated branch; reconcile federation contracts before implementation.

## GENESIS-MAX-003 — Repository and federation reconciliation (2026-12-28)

The candidate started at `657bba184ac6881cecc7a7c8a9511fb201deb517`; current `main` was observed at `e2b7c2d79ec401bda21c241f8e10345d9ecb0fe5`, one separate El Yunque monitoring-health change beyond common ancestor `6d112326c4e5307d593e12f572fbec5ff4704487`. The documentation branch is **not merged or rebased** by this record.

**Inspected producer assets:** `schemas/signal.schema.json`, `schemas/centinelas_item.schema.json`, `schemas/federation_export_manifest.schema.json`, `registry/foia/foia_disposition.schema.json`, `registry/foia/foia_export_envelope.schema.json`, `src/centinelas/route/contracts/{moneysweep,thehub}.schema.json`, `src/centinelas/foia_disposition.py`, `scripts/federation_export.py`, `data/reference/source_registry.csv`, `src/centinelas/ingest/sources.yaml`, `AGENTS.md`, and the GUI/federation docs. A recursive candidate GitHub tree returned 1,643 entries without truncation; enumerating paths is **not** a complete functional code audit.

**Canonical governance correction:** TheHub [TheHub ADR 0001](https://github.com/jotaele44/thehub-pr/blob/main/docs/adr/0001-federated-engines-single-hub.md) explicitly cites supersession by accepted [TheHub ADR 0014](https://github.com/jotaele44/thehub-pr/blob/main/docs/adr/0014-spoke-guis-are-complete-domain-apps.md). Under ADR 0014, Centinelas must offer complete domain workflows with parity; TheHub alone owns cross-producer correlation. TheHub [TheHub Federation GUI Standard](https://github.com/jotaele44/thehub-pr/blob/main/docs/FEDERATION_GUI_STANDARD.md) reports phased shared-shell adoption and existing Centinelas Tailwind 3 deviation. Do not assume shared-shell adoption or replace producer UI without the required specific gates.

**Provenance caution:** `schemas/signal.schema.json` uses `T1..T4` without defining a semantic hierarchy. `schemas/centinelas_item.schema.json` describes T2 as established media, whereas the README and secondary-source doctrine classify secondary media differently. `src/centinelas/ingest/sources.yaml` assigns some newsfeeds T1. Therefore **legacy source tier labels are producer-specific and cannot establish legal authority, authenticity, or enforceability**. A separate, citation-bound legal qualification model is required; do not silently rewrite historical tiers.

**Federation output:** The existing federation export manifest constrains stream names to `sources`, `entities`, `relationships`, `funding_awards`, `transactions`, `observations`, `alerts`, and `source_monitors`. New legal projections must initially link to `Signal`/`Matter` and existing export streams or await a coordinated versioned federation-contract change; do not silently append new stream enums.

### Implementation and qualification contract (candidate; not yet deployed)

All candidate records must retain `matter_id`, `signal_id` (when signal-derived), original citation or immutable source identity, source retrieval timestamp, producer provenance, legal authority section, jurisdiction, effective/repeal dates, review history, and contradiction/supersession links. Missing evidence must be `UNKNOWN` or `UNVERIFIED`, not false or compliant.

**Independent state axes (no aggregate confidence score):**

| Axis | Permitted candidate values |
|---|---|
| Source authenticity | `unverified`, `verified`, `disputed` |
| Enactment/effectivity | `unknown`, `proposed`, `effective`, `amended`, `repealed` |
| Jurisdictional applicability | `unknown`, `applicable`, `conditional`, `inapplicable` |
| Legal interpretation | `unreviewed`, `preliminary`, `disputed`, `independently_reviewed` |
| Implementation authority | `unknown`, `identified`, `conditional`, `verified` |
| Duty type | `unknown`, `discretionary`, `mandatory`, `conditional` |
| Enforcement route | `unknown`, `potential`, `qualified`, `unavailable` |
| Economic feasibility | `unassessed`, `theoretical`, `modeled`, `demonstrated` |
| Environmental outcome | `unassessed`, `beneficial`, `neutral`, `adverse`, `mixed` |
| Implementation | `proposed`, `authorized`, `underway`, `completed` |
| Public benefit | `unmeasured`, `projected`, `observed`, `independently_verified` |

**Actor/pathway projection:** Each proposed pathway must separately identify the initiating actor, petitioning actor, decision-maker, competent regulator, implementing institution, funding source, possible adjudicator, available reviewer, mandatory/discretionary distinction, legal standing, exhaustion prerequisites, statutory deadlines, adverse interests, evidence limits and remedy. The applicable actor strata include civilian, collective/NGO, private/cooperative, municipality, agency, regulator, territorial Legislature, Governor/executive, fiscal oversight, judiciary, federal agency, Congress and federal executive. None of these strata automatically implies power in a specific matter.

**State promotion gates:** A monitoring signal is not a legally effective statute. A statute is not proof of case applicability. A potential remedy is not a qualified enforcement route. A qualified legal argument is not a binding order. A missing agency response is not proof of a violation. Verified documents alone do not establish economic or ecological benefit. Legal conclusions require versioned authoritative texts, jurisdictional analysis, applicable amendments, material case law and independent professional review where needed.

### Review / risk ledger

- **GOV-001 (RESOLVED IN CANDIDATE):** Stale diagnostic-only UI assumption corrected against accepted ADR 0014.
- **SRC-001 (OPEN):** Evidence-tier vocabularies conflict; legal state model cannot reuse a universal T1–T4 hierarchy.
- **CTR-001 (OPEN):** New producer stream schemas require coordinated Hub contract approval; not authorized by this document.
- **GUI-001 (OPEN):** Current live before/after screenshots and GUI parity replay absent. Historical a11y screenshots do not substitute.
- **RUN-001 (OPEN):** CI/pytest and live runtime checks not claimed; GitHub documentation write is not executable integration.
- **GOV-002 (OPEN):** Cross-repository owner review and final mission adoption remain pending.
- **LEGAL-001 (OPEN):** No automatic qualification of legal interpretations or enforcement rights.

**Change scope:** documentation-only; neither `schemas/signal.schema.json` nor the FOIA/export contracts, user routes, administrative boundaries, working monitoring jobs or `main` are changed. Further implementation awaits explicit qualified contract/evaluation fixtures and applicable GUI parity tests.
