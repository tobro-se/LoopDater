import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import UserCard from "@/components/UserCard";
import type { LoopUser } from "@/lib/config";
import type { WorkflowRun } from "@/lib/github";

// Pin time so date-based calculations are deterministic.
// "now" = 2025-01-15T12:00:00Z
const NOW = new Date("2025-01-15T12:00:00Z");

const user: LoopUser = {
  id: "u1",
  name: "Alice",
  repo: "loop-alice",
  workflowFile: "build.yml",
  testflightEmail: "alice@example.com",
};

// A successful run created 5 days before "now" → 2025-01-10T12:00:00Z
// Expiry = created_at + 90 days = 2025-04-10T12:00:00Z → 85 days away (not urgent)
const successRun: WorkflowRun = {
  id: 1,
  status: "completed",
  conclusion: "success",
  created_at: "2025-01-10T12:00:00Z",
  html_url: "https://github.com/org/repo/actions/runs/1",
};

// A run expiring soon: created 78 days before now → expiry in 12 days (urgent, < 14)
const urgentRun: WorkflowRun = {
  id: 2,
  status: "completed",
  conclusion: "success",
  created_at: new Date(NOW.getTime() - 78 * 24 * 60 * 60 * 1000).toISOString(),
  html_url: "https://github.com/org/repo/actions/runs/2",
};

// ─── Tests that need deterministic dates (use fake timers) ───────────────────

describe("UserCard – rendering (fake timers)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders user name and email", () => {
    render(<UserCard user={user} run={null} />);
    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("alice@example.com")).toBeInTheDocument();
  });

  it('renders "Ready" when run has conclusion success', () => {
    render(<UserCard user={user} run={successRun} />);
    expect(screen.getByText("Ready")).toBeInTheDocument();
  });

  it("renders relative time since build", () => {
    render(<UserCard user={user} run={successRun} />);
    expect(screen.getByText("5 days ago")).toBeInTheDocument();
  });

  it('renders "Expires in X days" when last successful build exists', () => {
    render(<UserCard user={user} run={successRun} />);
    // 90 - 5 = 85 days until expiry
    expect(screen.getByText("Expires in 85 days")).toBeInTheDocument();
  });

  it("renders expiry text in red class when expiry < 14 days", () => {
    render(<UserCard user={user} run={urgentRun} />);
    const expiryEl = screen.getByText(/Expires in \d+ day/);
    expect(expiryEl).toHaveClass("text-red-400");
  });

  it('renders "Rebuild Loop" button', () => {
    render(<UserCard user={user} run={null} />);
    expect(screen.getByRole("button", { name: "Rebuild Loop" })).toBeInTheDocument();
  });

  it('shows "View on GitHub →" link when run has html_url', () => {
    render(<UserCard user={user} run={successRun} />);
    const link = screen.getByRole("link", { name: "View on GitHub →" });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", successRun.html_url);
  });
});

// ─── Tests that need real async (no fake timers) ─────────────────────────────

describe("UserCard – interactions (real timers)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("clicking Rebuild Loop calls fetch with correct payload", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ ok: true }),
    });
    vi.stubGlobal("fetch", mockFetch);

    render(<UserCard user={user} run={null} />);
    await userEvent.click(screen.getByRole("button", { name: "Rebuild Loop" }));

    expect(mockFetch).toHaveBeenCalledWith(
      "/api/trigger",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ userId: "u1" }),
      })
    );
  });

  it('shows "Build triggered!" message after successful trigger', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ ok: true }),
    });
    vi.stubGlobal("fetch", mockFetch);

    render(<UserCard user={user} run={null} />);
    await userEvent.click(screen.getByRole("button", { name: "Rebuild Loop" }));

    expect(screen.getByText(/Build triggered!/)).toBeInTheDocument();
  });

  it("shows error message when trigger fails", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      json: vi.fn().mockResolvedValue({ error: "Something went wrong" }),
    });
    vi.stubGlobal("fetch", mockFetch);

    render(<UserCard user={user} run={null} />);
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

    render(<UserCard user={user} run={null} />);

    // Start click but don't await — let it remain in-flight
    const ue = userEvent.setup();
    const clickPromise = ue.click(screen.getByRole("button", { name: "Rebuild Loop" }));

    // Button should become disabled while fetch is pending
    await waitFor(() => {
      expect(screen.getByRole("button")).toBeDisabled();
    });

    // Resolve and finish
    act(() => {
      resolveFetch({
        ok: true,
        json: vi.fn().mockResolvedValue({ ok: true }),
      });
    });
    await clickPromise;
  });
});
