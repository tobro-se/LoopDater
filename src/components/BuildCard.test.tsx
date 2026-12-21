import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BuildCard from "@/components/BuildCard";
import type { LoopConfig } from "@/lib/config";
import type { WorkflowRun } from "@/lib/github";

// Pin time so date-based calculations are deterministic.
// "now" = 2025-01-15T12:00:00Z
const NOW = new Date("2025-01-15T12:00:00Z");

const config: LoopConfig = {
  org: "tobro-se",
  repo: "LoopWorkspace",
  workflowFile: "build_loop.yml",
  members: [
    { id: "lisen", name: "Lisen" },
    { id: "loke", name: "Loke" },
    { id: "maja", name: "Maja" },
  ],
};

// A successful run created 5 days before "now" → 2025-01-10T12:00:00Z
// Expiry = created_at + 90 days = 2025-04-10T12:00:00Z → 85 days away (not urgent)
const successRun: WorkflowRun = {
  id: 1,
  status: "completed",
  conclusion: "success",
  created_at: "2025-01-10T12:00:00Z",
  html_url: "https://github.com/tobro-se/LoopWorkspace/actions/runs/1",
};

// A run expiring soon: created 78 days before now → expiry in 12 days (urgent, < 14)
const urgentRun: WorkflowRun = {
  id: 2,
  status: "completed",
  conclusion: "success",
  created_at: new Date(NOW.getTime() - 78 * 24 * 60 * 60 * 1000).toISOString(),
  html_url: "https://github.com/tobro-se/LoopWorkspace/actions/runs/2",
};

// ─── Tests that need deterministic dates (use fake timers) ───────────────────

describe("BuildCard – rendering (fake timers)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the last successful build time and date", () => {
    render(<BuildCard config={config} run={successRun} latest={successRun} />);
    expect(screen.getByText(/Last successful build: 5 days ago/)).toBeInTheDocument();
  });

  it("warns to contact support when a failed run is newer than the last success", () => {
    const failed: WorkflowRun = { ...successRun, id: 9, conclusion: "failure", created_at: "2025-01-14T12:00:00Z" };
    render(<BuildCard config={config} run={successRun} latest={failed} />);
    expect(screen.getByRole("alert")).toHaveTextContent(/contact support/i);
    expect(screen.getByText("Ready")).toBeInTheDocument();
  });

  it("does not warn when the failure is older than the last success", () => {
    const oldFailed: WorkflowRun = { ...successRun, id: 9, conclusion: "failure", created_at: "2025-01-05T12:00:00Z" };
    render(<BuildCard config={config} run={successRun} latest={oldFailed} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows a new-build-running note when a newer run is in progress", () => {
    const running: WorkflowRun = { ...successRun, id: 10, status: "in_progress", conclusion: null, created_at: "2025-01-15T11:00:00Z" };
    render(<BuildCard config={config} run={successRun} latest={running} />);
    expect(screen.getByText("New build running…")).toBeInTheDocument();
  });

  it('renders "Loop App" title', () => {
    render(<BuildCard config={config} run={null} />);
    expect(screen.getByText("Loop App")).toBeInTheDocument();
  });

  it("renders all member names", () => {
    render(<BuildCard config={config} run={null} />);
    expect(screen.getByText("Lisen")).toBeInTheDocument();
    expect(screen.getByText("Loke")).toBeInTheDocument();
    expect(screen.getByText("Maja")).toBeInTheDocument();
  });

  it('renders "Ready" when run has conclusion success', () => {
    render(<BuildCard config={config} run={successRun} />);
    expect(screen.getByText("Ready")).toBeInTheDocument();
  });

  it("renders relative time since build", () => {
    render(<BuildCard config={config} run={successRun} />);
    expect(screen.getByText(/5 days ago/)).toBeInTheDocument();
  });

  it('renders "Expires in X days" when last successful build exists', () => {
    render(<BuildCard config={config} run={successRun} />);
    // 90 - 5 = 85 days until expiry
    expect(screen.getByText("Expires in 85 days")).toBeInTheDocument();
  });

  it("renders expiry text in red class when expiry < 14 days", () => {
    render(<BuildCard config={config} run={urgentRun} />);
    const expiryEl = screen.getByText(/Expires in \d+ day/);
    expect(expiryEl).toHaveClass("text-red-400");
  });

  it("renders expiry text in green class when plenty of time", () => {
    render(<BuildCard config={config} run={successRun} />);
    const expiryEl = screen.getByText(/Expires in \d+ day/);
    expect(expiryEl).toHaveClass("text-green-400");
  });

  it('renders "Rebuild Loop" button', () => {
    render(<BuildCard config={config} run={null} />);
    expect(screen.getByRole("button", { name: "Rebuild Loop" })).toBeInTheDocument();
  });

  it('shows "View on GitHub →" link when run has html_url', () => {
    render(<BuildCard config={config} run={successRun} />);
    const link = screen.getByRole("link", { name: "View on GitHub →" });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", successRun.html_url);
  });
});

// ─── Tests that need real async (no fake timers) ─────────────────────────────

describe("BuildCard – interactions (real timers)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("clicking Rebuild Loop calls fetch with POST to /api/trigger", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ ok: true }),
    });
    vi.stubGlobal("fetch", mockFetch);

    render(<BuildCard config={config} run={null} />);
    await userEvent.click(screen.getByRole("button", { name: "Rebuild Loop" }));

    expect(mockFetch).toHaveBeenCalledWith(
      "/api/trigger",
      expect.objectContaining({ method: "POST" })
    );
  });

  it('shows "Build triggered!" message after successful trigger', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ ok: true }),
    });
    vi.stubGlobal("fetch", mockFetch);

    render(<BuildCard config={config} run={null} />);
    await userEvent.click(screen.getByRole("button", { name: "Rebuild Loop" }));

    expect(screen.getByText(/Build triggered!/)).toBeInTheDocument();
  });

  it("shows error message when trigger fails", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      json: vi.fn().mockResolvedValue({ error: "Something went wrong" }),
    });
    vi.stubGlobal("fetch", mockFetch);

    render(<BuildCard config={config} run={null} />);
    await userEvent.click(screen.getByRole("button", { name: "Rebuild Loop" }));

    expect(screen.getByText(/Something went wrong/)).toBeInTheDocument();
  });

  it("button is disabled while triggering", async () => {
    let resolveFetch!: (val: unknown) => void;
    const pendingPromise = new Promise((resolve) => {
      resolveFetch = resolve;
    });
    const mockFetch = vi.fn().mockReturnValue(pendingPromise);
    vi.stubGlobal("fetch", mockFetch);

    render(<BuildCard config={config} run={null} />);

    const ue = userEvent.setup();
    const clickPromise = ue.click(screen.getByRole("button", { name: "Rebuild Loop" }));

    await waitFor(() => {
      expect(screen.getByRole("button")).toBeDisabled();
    });

    act(() => {
      resolveFetch({
        ok: true,
        json: vi.fn().mockResolvedValue({ ok: true }),
      });
    });
    await clickPromise;
  });
});
