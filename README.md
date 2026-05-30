# LoopDater

A small web app for triggering [Loop](https://loopkit.github.io/loopdocs/) app builds for family members — without needing a Mac, Xcode, or any technical knowledge.

Built for my daughter and ex-wife who use Loop (a DIY automated insulin delivery app) and need their TestFlight build refreshed every 90 days.

## What it does

- Shows each family member's current Loop build status
- Displays how many days until their TestFlight build expires
- Lets them trigger a new build with one tap
- Polls GitHub Actions every 30 seconds so status stays fresh
- Alerts visually when a build is expiring soon, in progress, or failed

## How it works

The app talks to the GitHub API using a Personal Access Token stored server-side. Each family member has their own fork of [LoopWorkspace](https://github.com/LoopKit/LoopWorkspace) under a shared GitHub organisation. Triggering a build fires the GitHub Actions workflow that builds Loop and delivers it to TestFlight — the same way the [browser build method](https://loopkit.github.io/loopdocs/browser/bb-overview/) works, just wrapped in a friendlier interface.

## Stack

- [Next.js 15](https://nextjs.org) (App Router)
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS 4](https://tailwindcss.com)
- [Vitest](https://vitest.dev) + [React Testing Library](https://testing-library.com)

## Getting started

### Prerequisites

- A paid Apple Developer account
- A GitHub organisation with one LoopWorkspace fork per family member, each set up with the [browser build secrets](https://loopkit.github.io/loopdocs/browser/prepare-fork/)
- A GitHub Personal Access Token with `repo` and `workflow` scopes

### Setup

```bash
cp .env.local.example .env.local
```

Fill in `.env.local`:

```
GITHUB_PAT=github_pat_xxxx
GITHUB_ORG=your-github-org
LOOP_USERS=[
  {
    "id": "daughter",
    "name": "Emma",
    "repo": "LoopWorkspace-Emma",
    "workflowFile": "4 Build Loop.yml",
    "testflightEmail": "emma@example.com"
  }
]
```

Then:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Mock mode

To preview the UI without real GitHub credentials, set `NEXT_PUBLIC_MOCK=true` in `.env.local`. This shows four cards covering all states: ready, expiring soon, building, and failed.

## Testing

```bash
npm test
```

39 tests across lib utilities, API routes, and components.

## Disclaimer

This tool triggers Loop app builds only. It is not a medical device and provides no guarantees about the safety or correctness of the resulting app. Always verify your Loop app is working correctly after any update. You take full responsibility for building and running Loop — see the [official Loop disclaimer](https://loopkit.github.io/loopdocs/).
