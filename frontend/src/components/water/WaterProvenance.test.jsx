import React from "react";
import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getWaterDisruptionCandidates, getWaterDisruptionEvidence } from "@/api/pipelineClient";
import WaterProvenance from "./WaterProvenance";

vi.mock("@/api/pipelineClient", () => ({
  getWaterDisruptionCandidates: vi.fn(),
  getWaterDisruptionEvidence: vi.fn(),
}));

const HASH = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

describe("WaterProvenance", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows each candidate's source, hash, evidence, truth state and review status", async () => {
    getWaterDisruptionCandidates.mockResolvedValue({
      total: 1,
      items: [
        {
          candidate_id: "WDC-1",
          truth_state: "candidate",
          review_state: "pending",
          event_type: "main_break",
          municipalities: ["Caguas"],
          evidence_ids: ["EVD-1"],
        },
      ],
    });
    getWaterDisruptionEvidence.mockResolvedValue({
      evidence_id: "EVD-1",
      source_url: "https://aaa.pr.gov/aviso",
      content_hash: HASH,
    });

    render(<WaterProvenance />);

    const row = (await screen.findByText("WDC-1")).closest("tr");
    const cells = within(row);
    expect(cells.getByText("candidate")).toBeTruthy();
    expect(cells.getByText("pending")).toBeTruthy();
    expect(cells.getByText("EVD-1")).toBeTruthy();
    // The row holds exactly one link; getByRole throws if there are more.
    const link = cells.getByRole("link");
    expect(link.getAttribute("href")).toBe("https://aaa.pr.gov/aviso");
    expect(link.textContent).toBe("https://aaa.pr.gov/aviso (opens in a new tab)");
    expect(cells.getByTitle(HASH)).toBeTruthy();
    expect(getWaterDisruptionEvidence).toHaveBeenCalledWith("EVD-1");
  });

  it("never turns a non-web source_url into a link", async () => {
    getWaterDisruptionCandidates.mockResolvedValue({
      total: 1,
      items: [{ candidate_id: "WDC-2", truth_state: "candidate", review_state: "pending", evidence_ids: ["EVD-2"] }],
    });
    getWaterDisruptionEvidence.mockResolvedValue({ evidence_id: "EVD-2", source_url: "javascript:alert(1)", content_hash: HASH });

    render(<WaterProvenance />);

    const row = (await screen.findByText("WDC-2")).closest("tr");
    expect(within(row).queryByRole("link")).toBeNull();
    expect(within(row).getByText("javascript:alert(1)")).toBeTruthy();
  });

  it("says so when the backend cannot be reached", async () => {
    getWaterDisruptionCandidates.mockResolvedValue(null);
    render(<WaterProvenance />);
    expect(await screen.findByText("Candidate provenance could not be loaded from the backend.")).toBeTruthy();
    expect(getWaterDisruptionEvidence).not.toHaveBeenCalled();
  });

  it("says so when no candidates exist yet", async () => {
    getWaterDisruptionCandidates.mockResolvedValue({ total: 0, items: [] });
    render(<WaterProvenance />);
    expect(await screen.findByText("No candidates have been extracted yet.")).toBeTruthy();
  });
});
