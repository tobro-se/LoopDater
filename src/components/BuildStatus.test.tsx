import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import BuildStatus from "@/components/BuildStatus";
import type { WorkflowRun } from "@/lib/github";

function makeRun(overrides: Partial<WorkflowRun> = {}): WorkflowRun {
  return {
    id: 1,
    status: "completed",
    conclusion: null,
    created_at: "2025-01-10T10:00:00Z",
    html_url: "https://github.com/org/repo/actions/runs/1",
    ...overrides,
  };
}

describe("BuildStatus", () => {
  it('renders "No builds yet" when run is null', () => {
    render(<BuildStatus run={null} />);
    expect(screen.getByText("No builds yet")).toBeInTheDocument();
  });

  it('renders "Building…" when status is "in_progress"', () => {
    render(<BuildStatus run={makeRun({ status: "in_progress", conclusion: null })} />);
    expect(screen.getByText("Building…")).toBeInTheDocument();
  });

  it('renders "Building…" when status is "queued"', () => {
    render(<BuildStatus run={makeRun({ status: "queued", conclusion: null })} />);
    expect(screen.getByText("Building…")).toBeInTheDocument();
  });

  it('renders "Ready" when conclusion is "success"', () => {
    render(<BuildStatus run={makeRun({ conclusion: "success" })} />);
    expect(screen.getByText("Ready")).toBeInTheDocument();
  });

  it('renders "Failed" when conclusion is "failure"', () => {
    render(<BuildStatus run={makeRun({ conclusion: "failure" })} />);
    expect(screen.getByText("Failed")).toBeInTheDocument();
  });

  it('renders "Failed" when conclusion is "cancelled"', () => {
    render(<BuildStatus run={makeRun({ conclusion: "cancelled" })} />);
    expect(screen.getByText("Failed")).toBeInTheDocument();
  });

  it('renders "Unknown" for unrecognised state', () => {
    render(<BuildStatus run={makeRun({ status: "completed", conclusion: "timed_out" })} />);
    expect(screen.getByText("Unknown")).toBeInTheDocument();
  });
});
