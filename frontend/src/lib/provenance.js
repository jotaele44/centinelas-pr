// Federation provenance vocabulary for water-disruption candidates.
//
// The hub's GUI-backend contract asks every producer GUI to show source_ref,
// source_hash, evidence_ids, truth_state and review_status when its records carry
// them. The water-disruption producer (src/centinelas/water_disruption.py) stores the
// same facts under its own names; this is the one place they are mapped:
//
//   source_ref    <- evidence.source_url    (capture_evidence)
//   source_hash   <- evidence.content_hash  (sha256 of title and body)
//   evidence_ids  <- candidate.evidence_ids
//   truth_state   <- candidate.truth_state  ("candidate" until review)
//   review_status <- candidate.review_state ("pending" on extraction)
//
// A value the producer did not record stays null; nothing is inferred.

export function toFederationProvenance(candidate, evidenceById = {}) {
  const evidenceIds = Array.isArray(candidate?.evidence_ids) ? candidate.evidence_ids : [];
  return {
    candidate_id: candidate?.candidate_id ?? null,
    truth_state: candidate?.truth_state ?? null,
    review_status: candidate?.review_state ?? null,
    evidence_ids: evidenceIds,
    sources: evidenceIds.map((evidenceId) => {
      const evidence = evidenceById[evidenceId];
      return {
        evidence_id: evidenceId,
        source_ref: evidence?.source_url ?? null,
        source_hash: evidence?.content_hash ?? null,
      };
    }),
  };
}

// The newest candidates first, at most `limit` of them: the store is append-only.
export function latestCandidates(items, limit = 25) {
  return Array.isArray(items) ? items.slice(-limit).reverse() : [];
}

// Only an absolute http(s) URL becomes a link; anything else is shown as text, so a
// captured source_url can never become a javascript: or data: link.
export function isWebUrl(value) {
  try {
    const { protocol } = new URL(String(value));
    return protocol === "http:" || protocol === "https:";
  } catch (_error) {
    return false;
  }
}
