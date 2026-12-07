# Development plan

Work one milestone at a time. Check a task only after its acceptance and verification steps pass. Record commands and results below each milestone. No implementation has started.

## Phase 0 — planning

- [x] CE-000 Review requirements, verify provider contracts, and document scope, architecture, API, and tests. Acceptance: five documents exist and distinguish provider coverage. Verify: review docs against `build.md` and provider documentation. Commit: `docs: plan Currency Explorer architecture and milestones`.

## Phase 1 — foundation

- [x] CE-001 Initialize Next.js 16, React, strict TypeScript, pnpm, Tailwind, ESLint, and Prettier. Depends on CE-000. Acceptance: default app runs and builds. Verify: install, lint, typecheck, build. Commit: `chore: initialize Next.js application`.

CE-001 verification (2026-12-04): `pnpm install --lockfile-only`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed. Scaffold uses Next.js 16.5.0, React 19.3.1, and pnpm 10.24.0. Git initialization remains with the developer.

- [x] CE-002 Add shadcn UI foundation, next-themes, layout, and responsive navigation. Depends on CE-001. Acceptance: every planned route has a navigable page shell at mobile and desktop widths. Verify: lint, typecheck, build; responsive and keyboard checks remain for MVP review. Commit: `feat: add application shell and themes`.

CE-002 verification (2026-12-04): `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed. The header uses horizontally scrollable navigation on narrow screens. A manual browser check remains for CE-010. Favorites and Settings placeholders were later removed at the developer's request.

## Phase 2 — data layer

- [x] CE-003 Implement server-only ExchangeRate-API adapter with Zod validation, timeout, and caching. Depends on CE-001. Acceptance: normalized latest rates and typed failures. Verify: mocked provider tests, optional live smoke check. Commit: `feat: add latest rate provider`.

CE-003 verification (2026-12-04): 7 mocked adapter tests, lint, typecheck, and production build passed. A live provider smoke check remains optional. The overview styling and font were refreshed in this milestone at the developer's request.

- [x] CE-004 Implement `/api/rates` and `/api/currencies`. Depends on CE-003. Acceptance: validated parameters, stable JSON and error statuses, support-aware metadata. Verify: live HTTP requests for both endpoints. Commit: `feat: expose latest rates API`.
- [x] CE-005 Implement Frankfurter v2 adapter and historical route. Depends on CE-001 and CE-004. Acceptance: real observations only, validated dates and pair coverage. Verify: mocked adapter tests and live HTTP request. Commit: `feat: add historical rates API`.

## Phase 3 — converter

- [x] CE-006 Add searchable selector and pure conversion utility. Depends on CE-004. Acceptance: finite nonnegative input, zero and identical codes work. Verify: unit tests. Commit: `feat: add currency conversion controls`.
- [ ] CE-007 Add live converter, swap, source and freshness labels, and URL parameters. Depends on CE-006. Acceptance: amount edits make no network request; back/forward restores selections. Verify: Playwright converter journey. Commit: `feat: connect converter to latest rates`.

## Phase 4 — rate explorer and MVP

- [x] CE-008 Add TanStack Query provider and typed API client. Depends on CE-004. Acceptance: cached, cancellable requests with bounded retries. Verify: manual network inspection remains. Commit: `feat: configure client rate queries`.
- [ ] CE-009 Add TanStack Table rate explorer with base, search, sort, and refresh. Depends on CE-008. Acceptance: source, timestamps, empty and error states; URL filters. Verify: component and Playwright tests. Commit: `feat: add exchange rate explorer`.
- [ ] CE-010 Finish overview, attribution, accessibility, and responsive MVP review. Depends on CE-002, CE-007, CE-009. Acceptance: all MVP features and states work; production build passes. Verify: lint, typecheck, unit, E2E, build. Commit: `feat: complete Currency Explorer MVP`.

## Phase 5 — history

- [ ] CE-011 Add Recharts trend view, periods, custom dates, table, and pure statistics. Depends on CE-005 and CE-010. Acceptance: actual observations and clear unavailable state. Verify: statistics tests and Playwright history journey. Commit: `feat: add historical trend explorer`.

## Phase 6 — release quality

- [ ] CE-014 Complete accessibility, error, mobile, and performance review. Depends on CE-011. Acceptance: known issues resolved or documented. Verify: full test suite and manual checks. Commit: `test: complete application quality review`.
- [ ] CE-015 Complete deployment configuration. Depends on CE-014. Acceptance: clean install, build, and documented deployment. Verify: production build and optional provider smoke test. Commit: `docs: prepare Currency Explorer release`.

## Simplified app status

The developer requested a smaller complete app without Favorites or Settings. The overview, converter, rate table, and historical chart now work with live data. Searchable currency inputs, custom history dates, dark mode, source labels, and a new exchange logo are implemented. Remaining quality work includes browser journeys, URL synchronization for all filters, and final responsive/accessibility review. No deployment has been requested.

## Improvement pass (2026-12-07)

- Fixes: copy formats the result and confirms; small results keep significant digits and each currency's minor unit; URL codes are normalized and unknown codes fall back; amounts accept thousands separators with a decimal keypad; removed the unused buy/sell calculator; `errorResponse` moved from a route file to `src/server/http.ts`.
- Cross rates: one USD table drives the converter, rates table, and overview; the rates page shows the next provider update instead of a Refresh button.
- URL state for rates (`base`, `q`) and history (`from`, `to`, `period`, `start`, `end`); `aria-sort` on table headers; dark-mode chart with formatted tooltip; custom history range defaults to the last 30 days.
- Verify: 27 Vitest tests (including converter component tests), lint, typecheck, and production build passed. Playwright journeys remain open.

## Open decisions for review

1. Approve the one-year maximum custom history range, which keeps initial responses bounded.
2. Confirm whether the MVP should expose history as an explanatory placeholder or hide it until its phase.
3. Choose Vercel or another host when deployment begins.
