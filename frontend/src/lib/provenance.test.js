import { describe, expect, it } from "vitest";
import { isWebUrl, latestCandidates, toFederationProvenance } from "./provenance";

const candidate = {
  candidate_id: "WDC-1",
  truth_state: "candidate",
  review_state: "pending",
  evidence_ids: ["EVD-1", "EVD-2"],
};

describe("toFederationProvenance", () => {
  it("maps the producer's field names onto the federation vocabulary", () => {
    const provenance = toFederationProvenance(candidate, {
      "EVD-1": { evidence_id: "EVD-1", source_url: "https://aaa.pr.gov/aviso", content_hash: "ab12" },
    });
    expect(provenance).toEqual({
      candidate_id: "WDC-1",
      truth_state: "candidate",
      review_status: "pending",
      evidence_ids: ["EVD-1", "EVD-2"],
      sources: [
        { evidence_id: "EVD-1", source_ref: "https://aaa.pr.gov/aviso", source_hash: "ab12" },
        // Evidence the backend did not return stays null rather than guessed.
        { evidence_id: "EVD-2", source_ref: null, source_hash: null },
      ],
    });
  });

  it("returns nulls, not inventions, for a record without provenance", () => {
    expect(toFederationProvenance({})).toEqual({
      candidate_id: null,
      truth_state: null,
      review_status: null,
      evidence_ids: [],
      sources: [],
    });
  });
});

describe("latestCandidates", () => {
  it("returns the newest records of the append-only store first", () => {
    expect(latestCandidates([1, 2, 3, 4], 2)).toEqual([4, 3]);
    expect(latestCandidates(undefined)).toEqual([]);
  });
});

describe("isWebUrl", () => {
  it("accepts only absolute http(s) URLs", () => {
    expect(isWebUrl("https://aaa.pr.gov/aviso")).toBe(true);
    expect(isWebUrl("http://example.org")).toBe(true);
    expect(isWebUrl("javascript:alert(1)")).toBe(false);
    expect(isWebUrl("data:text/html,x")).toBe(false);
    expect(isWebUrl("/relative")).toBe(false);
    expect(isWebUrl(null)).toBe(false);
  });
});
