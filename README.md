# Todo Fun App

A local-only, offline-first todo list PWA for day-to-day task lists. No
backend, no accounts:

- The **list view**'s entire state (tasks, text, active/completed status)
  round-trips through the URL, so a link is a complete, shareable snapshot of
  a list.
- The **Home page** shows named "saved templates" — lists you've explicitly
  saved to reuse later — stored in `localStorage` and exportable/importable
  as a single JSON file.
- An unsaved list is auto-saved as a recoverable draft, so navigating away
  without saving doesn't lose it.

See [`PLAN.md`](./PLAN.md) for the full design and implementation notes.

## Development

```sh
npm install
npm run dev
```

## Testing

```sh
npm run check    # type-check
npm test         # unit tests (Vitest)
npm run test:e2e # end-to-end tests (Playwright)
```

## Building

```sh
npm run build    # outputs to dist/, base-pathed for GitHub Pages
npm run preview  # locally preview the production build
```

Pushes to `main` are built and deployed to GitHub Pages automatically (see
`.github/workflows/deploy.yml`).
