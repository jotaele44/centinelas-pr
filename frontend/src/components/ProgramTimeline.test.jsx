import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import ProgramTimeline from "./ProgramTimeline";

describe("ProgramTimeline phase selection", () => {
  it("exposes one selected phase, updates it with the filter, and keeps result behavior", () => {
    const items = [
      { id: "fixture-now", phase: "NOW", title: "Now fixture", detail: "Example", category: "Fixture" },
      { id: "fixture-blocked", phase: "BLOCKED", title: "Blocked fixture", detail: "Example", category: "Fixture" },
    ];
    render(<MemoryRouter><ProgramTimeline producerId="timeline-fixture" items={items} /></MemoryRouter>);
    const region = within(screen.getByRole("region", { name: "Program timeline and upcoming work" }));
    const all = region.getByRole("button", { name: "ALL", pressed: true });
    const blocked = region.getByRole("button", { name: "BLOCKED", pressed: false });
    expect(region.getAllByRole("button", { pressed: true })).toHaveLength(1);
    expect(region.getByText("Now fixture")).toBeVisible();
    fireEvent.click(blocked);
    expect(blocked).toHaveAttribute("aria-pressed", "true");
    expect(all).toHaveAttribute("aria-pressed", "false");
    expect(region.getAllByRole("button", { pressed: true })).toHaveLength(1);
    expect(region.queryByText("Now fixture")).not.toBeInTheDocument();
    fireEvent.click(all);
    expect(all).toHaveAttribute("aria-pressed", "true");
    expect(blocked).toHaveAttribute("aria-pressed", "false");
    expect(region.getByText("Now fixture")).toBeVisible();
  });
});
