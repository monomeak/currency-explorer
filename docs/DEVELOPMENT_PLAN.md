# Development plan

Work one milestone at a time. Check a task only after its acceptance and verification steps pass. Record commands and results below each milestone. No implementation has started.

## Phase 0 — planning

- [x] CE-000 Review requirements, verify provider contracts, and document scope, architecture, API, and tests. Acceptance: five documents exist and distinguish provider coverage. Verify: review docs against `build.md` and provider documentation. Commit: `docs: plan Currency Explorer architecture and milestones`.

## Phase 1 — foundation

- [x] CE-001 Initialize Next.js 16, React, strict TypeScript, pnpm, Tailwind, ESLint, and Prettier. Depends on CE-000. Acceptance: default app runs and builds. Verify: install, lint, typecheck, build. Commit: `chore: initialize Next.js application`.

CE-001 verification (2026-12-04): `pnpm install --lockfile-only`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed. Scaffold uses Next.js 16.5.0, React 19.3.1, and pnpm 10.24.0. Git initialization remains with the developer.
- [x] CE-002 Add shadcn UI foundation, next-themes, layout, and responsive navigation. Depends on CE-001. Acceptance: every planned route has a navigable page shell at mobile and desktop widths. Verify: lint, typecheck, build; responsive and keyboard checks remain for MVP review. Commit: `feat: add application shell and themes`.

CE-002 verification (2026-12-04): `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed. The header uses horizontally scrollable navigation on narrow screens. History, favorites, and settings routes are labeled as upcoming features. A manual browser check remains for CE-010.

## Phase 2 — data layer

- [x] CE-003 Implement server-only ExchangeRate-API adapter with Zod validation, timeout, and caching. Depends on CE-001. Acceptance: normalized latest rates and typed failures. Verify: mocked provider tests, optional live smoke check. Commit: `feat: add latest rate provider`.

CE-003 verification (2026-12-04): 7 mocked adapter tests, lint, typecheck, and production build passed. A live provider smoke check remains optional. The overview styling and font were refreshed in this milestone at the developer's request.
- [ ] CE-004 Implement `/api/rates` and `/api/currencies`. Depends on CE-003. Acceptance: validated parameters, stable JSON and error statuses, support-aware metadata. Verify: route tests and HTTP requests. Commit: `feat: expose latest rates API`.
- [ ] CE-005 Implement Frankfurter v2 adapter and historical route. Depends on CE-001 and CE-004. Acceptance: real observations only, validated dates and pair coverage. Verify: mocked range and error tests. Commit: `feat: add historical rates API`.

## Phase 3 — converter

- [ ] CE-006 Add searchable selector and pure conversion utility. Depends on CE-004. Acceptance: finite nonnegative input, zero and identical codes work. Verify: unit and component tests. Commit: `feat: add currency conversion controls`.
- [ ] CE-007 Add live converter, swap, source and freshness labels, and URL parameters. Depends on CE-006. Acceptance: amount edits make no network request; back/forward restores selections. Verify: Playwright converter journey. Commit: `feat: connect converter to latest rates`.

## Phase 4 — rate explorer and MVP

- [ ] CE-008 Add TanStack Query provider and typed API client. Depends on CE-004. Acceptance: cached, cancellable requests with bounded retries. Verify: query state tests. Commit: `feat: configure client rate queries`.
- [ ] CE-009 Add TanStack Table rate explorer with base, search, sort, favorites action placeholder, and refresh. Depends on CE-008. Acceptance: source, timestamps, empty and error states; URL filters. Verify: component and Playwright tests. Commit: `feat: add exchange rate explorer`.
- [ ] CE-010 Finish overview, attribution, accessibility, and responsive MVP review. Depends on CE-002, CE-007, CE-009. Acceptance: all MVP features and states work; production build passes. Verify: lint, typecheck, unit, E2E, build. Commit: `feat: complete Currency Explorer MVP`.

## Phase 5 — history

- [ ] CE-011 Add Recharts trend view, periods, custom dates, table, and pure statistics. Depends on CE-005 and CE-010. Acceptance: actual observations and clear unavailable state. Verify: statistics tests and Playwright history journey. Commit: `feat: add historical trend explorer`.

## Phase 6 — personalization

- [ ] CE-012 Persist favorite currencies and pairs in LocalStorage. Depends on CE-010. Acceptance: add, remove, reload, and saved-pair conversion. Verify: component and E2E tests. Commit: `feat: add saved currencies and pairs`.
- [ ] CE-013 Add base, target, precision, theme, and reset settings. Depends on CE-012. Acceptance: preferences restore without hydration mismatch. Verify: settings E2E and theme check. Commit: `feat: add local application settings`.

## Phase 7 — release quality

- [ ] CE-014 Complete accessibility, error, mobile, and performance review. Depends on CE-011 and CE-013. Acceptance: known issues resolved or documented. Verify: full test suite and manual checks. Commit: `test: complete application quality review`.
- [ ] CE-015 Complete README and deployment configuration. Depends on CE-014. Acceptance: clean install, build, and documented deployment. Verify: production build and optional provider smoke test. Commit: `docs: prepare Currency Explorer release`.

## Open decisions for review

1. Approve the one-year maximum custom history range, which keeps initial responses bounded.
2. Confirm whether the MVP should expose history and favorites routes as explanatory placeholders or hide them until their phases.
3. Choose Vercel or another host when deployment begins.
