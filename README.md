# LoopDater

A small web app for triggering [Loop](https://loopkit.github.io/loopdocs/) app builds for family members — without needing a Mac, Xcode, or any technical knowledge.

Built for family members who use Loop (a DIY automated insulin delivery app) and need their TestFlight build refreshed every 90 days.

## What it does

- Shows each family member's current Loop build status
- Displays how many days until their TestFlight build expires
- Lets them trigger a new build with one tap
- Polls GitHub Actions every 30 seconds so status stays fresh
- Alerts visually when a build is expiring soon, in progress, or failed

## How it works

The app talks to the GitHub API using a Personal Access Token stored server-side. All members share one [LoopWorkspace](https://github.com/LoopKit/LoopWorkspace) fork in a GitHub organisation. Triggering a build fires that fork's GitHub Actions workflow, which builds Loop and delivers it to TestFlight — the same way the [browser build method](https://loopkit.github.io/loopdocs/browser/bb-overview/) works, just wrapped in a friendlier interface. Access to the app is protected by a shared PIN.

## Stack

- [Next.js 15](https://nextjs.org) (App Router)
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS 4](https://tailwindcss.com)
- [Vitest](https://vitest.dev) + [React Testing Library](https://testing-library.com)

## Getting started

### Prerequisites

- A paid Apple Developer account
- A GitHub organisation with a LoopWorkspace fork set up with the [browser build secrets](https://loopkit.github.io/loopdocs/browser/prepare-fork/)
- A GitHub Personal Access Token with `repo` and `workflow` scopes

### Setup

```bash
cp .env.local.example .env.local
```

Fill in `.env.local`:

| Variable | Description |
| --- | --- |
| `GITHUB_PAT` | Personal Access Token (`repo` + `workflow`) |
| `GITHUB_ORG` | GitHub organisation that owns the fork |
| `LOOP_REPO` | Name of the LoopWorkspace fork |
| `LOOP_WORKFLOW_FILE` | Workflow to trigger (default `build_loop.yml`) |
| `LOOP_MEMBERS` | JSON array of `{ "id", "name" }` shown in the UI |
| `APP_PIN` | PIN required to open the app |
| `NEXT_PUBLIC_MOCK` | `true` to use mock data |

Then:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Mock mode

To preview the UI without real GitHub credentials, set `NEXT_PUBLIC_MOCK=true` in `.env.local`. This shows four cards covering all states: ready, expiring soon, building, and failed.

## Development

```bash
npm test          # Vitest unit/component tests
npm run lint      # ESLint
npm run typecheck # tsc --noEmit
npm run build     # production build
```

CI (`.github/workflows/ci.yml`) runs all four on every pull request and on pushes to `main`.

## Deployment

Hosted on [Vercel](https://loop-dater.vercel.app) via the Git integration. Environment variables above are configured in the Vercel project. Pushes to `main` deploy to production, so changes go through pull requests with CI passing; PRs get Vercel preview deployments.

## Disclaimer

This tool triggers Loop app builds only. It is not a medical device and provides no guarantees about the safety or correctness of the resulting app. Always verify your Loop app is working correctly after any update. You take full responsibility for building and running Loop — see the [official Loop disclaimer](https://loopkit.github.io/loopdocs/).
