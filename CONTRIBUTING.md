# Contributing

`main` deploys to production on Vercel, so never push to it directly.

1. Branch from `main` (`feat/…`, `fix/…`, `chore/…`).
2. Make your change and run `npm run lint && npm run typecheck && npm test && npm run build`.
3. Open a pull request. CI must pass before merging; the Vercel preview shows the result.
4. Squash-merge into `main`.
