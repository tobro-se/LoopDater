import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import BuildStatus from "@/components/BuildStatus";
import type { WorkflowRun } from "@/lib/github";

function makeRun(overrides: Partial<WorkflowRun> = {}): WorkflowRun {
  return {
    id: 1,
    status: "completed",
    conclusion: "success",
    created_at: "2025-01-10T10:00:00Z",
    html_url: "https://github.com/org/repo/actions/runs/1",
    ...overrides,
  };
}

describe("BuildStatus", () => {
  it('renders "No successful build yet" when there are no runs', () => {
    render(<BuildStatus run={null} />);
    expect(screen.getByText("No successful build yet")).toBeInTheDocument();
  });

  it('renders "Ready" when there is a successful run', () => {
    render(<BuildStatus run={makeRun()} />);
    expect(screen.getByText("Ready")).toBeInTheDocument();
  });

  it('stays "Ready" when a newer run failed (the failure is shown separately)', () => {
    render(<BuildStatus run={makeRun()} latest={makeRun({ conclusion: "failure" })} />);
    expect(screen.getByText("Ready")).toBeInTheDocument();
  });

  it('renders "Building…" with no success and an in-progress run', () => {
    render(
      <BuildStatus run={null} latest={makeRun({ status: "in_progress", conclusion: null })} />
    );
    expect(screen.getByText("Building…")).toBeInTheDocument();
  });

  it('renders "Building…" with no success and a queued run', () => {
    render(<BuildStatus run={null} latest={makeRun({ status: "queued", conclusion: null })} />);
    expect(screen.getByText("Building…")).toBeInTheDocument();
  });

  it('renders "Failed" with no success and a failed run', () => {
    render(<BuildStatus run={null} latest={makeRun({ conclusion: "failure" })} />);
    expect(screen.getByText("Failed")).toBeInTheDocument();
  });
});
